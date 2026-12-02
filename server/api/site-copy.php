<?php
require_once __DIR__ . '/common.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  json_response(['ok'=>false,'error'=>'Method not allowed'],405);
}

ensure_schema();
$row = db()->query('SELECT content_json FROM site_copy WHERE id = 1 LIMIT 1')->fetch();
if (!$row) {
  json_response(['ok'=>true,'copy'=>(object)[]]);
}

$copy = json_decode((string)$row['content_json']);
if (!($copy instanceof stdClass)) {
  json_response(['ok'=>false,'error'=>'Published website content is invalid.'],500);
}

json_response(['ok'=>true,'copy'=>$copy]);
