<?php
require_once __DIR__ . '/common.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Allow: POST');
  json_response(['ok'=>false,'error'=>'Method not allowed'], 405);
}

if (!same_origin_request()) {
  json_response(['ok'=>false,'error'=>'Invalid origin'], 403);
}

$contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($contentLength > 16384) {
  json_response(['ok'=>false,'error'=>'The enquiry is too large'], 413);
}

$body = json_decode(file_get_contents('php://input'), true);
if (!is_array($body)) {
  json_response(['ok'=>false,'error'=>'Invalid enquiry data'], 400);
}

$field = static function (string $key) use ($body): string {
  return isset($body[$key]) && is_string($body[$key]) ? trim($body[$key]) : '';
};

$name = $field('name');
$company = $field('company');
$phone = $field('phone');
$service = $field('service');
$machine = $field('machine');
$intent = $field('intent');
$capacity = $field('capacity');
$location = $field('location');
$expectedDate = $field('expectedDate');
$message = $field('message');

$length = static function (string $value): int {
  $count = preg_match_all('/./us', $value);
  return $count === false ? PHP_INT_MAX : $count;
};

$errors = [];
if ($name === '' || $phone === '' || $machine === '' || $capacity === '' || $location === '') {
  $errors[] = 'Complete the required quote fields.';
}
if ($intent !== 'Buy' && $intent !== 'Hire') {
  $errors[] = 'Choose whether you want to buy or hire.';
}
$phoneDigits = preg_match_all('/[0-9]/', $phone);
if (
  $phoneDigits === false ||
  $phoneDigits < 7 ||
  preg_match('/^\+?[0-9().\-\s]+$/', $phone) !== 1
) {
  $errors[] = 'Enter a valid WhatsApp number.';
}
if (
  $length($name) > 190 ||
  $length($company) > 190 ||
  $length($phone) > 50 ||
  $length($service) > 190 ||
  $length($machine) > 190 ||
  $length($capacity) > 500 ||
  $length($location) > 255 ||
  $length($expectedDate) > 10 ||
  $length($message) > 4000
) {
  $errors[] = 'One or more enquiry fields are too long.';
}
if ($expectedDate !== '') {
  $date = DateTimeImmutable::createFromFormat('!Y-m-d', $expectedDate);
  if (!$date || $date->format('Y-m-d') !== $expectedDate) {
    $errors[] = 'Enter a valid expected date.';
  }
}
if ($errors) {
  json_response(['ok'=>false,'error'=>implode(' ', $errors)], 422);
}

try {
  ensure_schema();
  $pdo = db();
  $ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
  $ipHash = hash_hmac('sha256', $ip, DB_PASSWORD);

  $pdo->beginTransaction();
  $pdo->prepare(
    'INSERT IGNORE INTO public_quote_rate_limits (ip_hash,window_started_at,request_count) VALUES (?,UTC_TIMESTAMP(),0)'
  )->execute([$ipHash]);
  $pdo->prepare(
    'UPDATE public_quote_rate_limits SET request_count=IF(window_started_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 MINUTE),1,request_count+1), window_started_at=IF(window_started_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 MINUTE),UTC_TIMESTAMP(),window_started_at) WHERE ip_hash=?'
  )->execute([$ipHash]);
  $limit = $pdo->prepare('SELECT request_count FROM public_quote_rate_limits WHERE ip_hash=?');
  $limit->execute([$ipHash]);
  if ((int)$limit->fetchColumn() > 10) {
    $pdo->commit();
    json_response(['ok'=>false,'error'=>'Too many quote requests from this network. Please wait a few minutes or contact us directly.'], 429);
  }

  $machineDescription = [
    'Machine or product: ' . $machine,
    'Required capacity/output: ' . $capacity,
    'Expected purchase/hire date: ' . ($expectedDate !== '' ? $expectedDate : 'To be confirmed'),
  ];
  if ($message !== '') {
    $machineDescription[] = 'Additional requirements: ' . $message;
  }
  $notes = implode("\n", $machineDescription);
  $now = gmdate('Y-m-d H:i:s');
  $timeline = json_encode(
    [['date'=>gmdate('Y-m-d'),'note'=>'Inbound quote received through the website.','author'=>'Website']],
    JSON_UNESCAPED_UNICODE,
  );
  if ($timeline === false) {
    throw new RuntimeException('Could not encode the quote timeline.');
  }

  $insert = $pdo->prepare(
    'INSERT INTO crm_clients (id,name,organization,phone,email,location,province,service,equipment_interest,intent,stage,priority,deal_value,deal_value_display,last_contact,next_follow_up,notes,timeline_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
  );
  $insert->execute([
    'CRM-' . bin2hex(random_bytes(16)),
    $name,
    $company !== '' ? $company : 'Website inquiry',
    $phone,
    '',
    $location,
    'Not specified',
    $service !== '' ? $service : $machine,
    $machine,
    $intent,
    'Lead',
    'Normal',
    0,
    '$0',
    $now,
    'Not set',
    $notes,
    $timeline,
  ]);
  $pdo->commit();
  json_response(['ok'=>true]);
} catch (Throwable $error) {
  if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
    $pdo->rollBack();
  }
  error_log('[public quote lead] ' . $error->getMessage());
  json_response(['ok'=>false,'error'=>'We could not save your enquiry. Please try WhatsApp directly or try again shortly.'], 500);
}
