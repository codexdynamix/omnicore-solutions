const baseUrl = process.env.HOSTINGER_SITE_URL;
const expectedCommit = process.env.EXPECTED_COMMIT;

if (!baseUrl || !expectedCommit) {
  throw new Error(
    "HOSTINGER_SITE_URL and EXPECTED_COMMIT are required for deployment verification.",
  );
}

let lastError;
let verified = false;

for (let attempt = 1; attempt <= 12; attempt += 1) {
  try {
    const versionResponse = await fetch(new URL("/deploy-version.json", baseUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!versionResponse.ok) {
      throw new Error(`Version check returned HTTP ${versionResponse.status}`);
    }

    const version = await versionResponse.json();
    if (version.commit !== expectedCommit) {
      throw new Error(`Expected commit ${expectedCommit}, found ${version.commit ?? "unknown"}`);
    }

    const apiResponse = await fetch(new URL("/api/auth.php?action=me", baseUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const contentType = apiResponse.headers.get("content-type") ?? "";
    if (apiResponse.status !== 401 || !contentType.includes("application/json")) {
      const body = await apiResponse.text();
      throw new Error(
        `PHP auth API check returned HTTP ${apiResponse.status} (${contentType}): ${body.slice(0, 200)}`,
      );
    }

    const payload = await apiResponse.json();
    if (payload.error !== "Unauthorized") {
      throw new Error("PHP auth API did not return the expected unauthenticated response.");
    }

    const leadResponse = await fetch(new URL("/api/leads.php", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const leadContentType = leadResponse.headers.get("content-type") ?? "";
    if (leadResponse.status !== 422 || !leadContentType.includes("application/json")) {
      const body = await leadResponse.text();
      throw new Error(
        `Public quote API check returned HTTP ${leadResponse.status} (${leadContentType}): ${body.slice(0, 200)}`,
      );
    }

    const leadPayload = await leadResponse.json();
    if (leadPayload.ok !== false || typeof leadPayload.error !== "string") {
      throw new Error("Public quote API did not validate an incomplete enquiry as expected.");
    }

    const copyResponse = await fetch(new URL("/api/site-copy.php", baseUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const copyContentType = copyResponse.headers.get("content-type") ?? "";
    if (!copyResponse.ok || !copyContentType.includes("application/json")) {
      const body = await copyResponse.text();
      throw new Error(
        `Published content API check returned HTTP ${copyResponse.status} (${copyContentType}): ${body.slice(0, 200)}`,
      );
    }

    const copyPayload = await copyResponse.json();
    if (
      copyPayload.ok !== true ||
      !copyPayload.copy ||
      typeof copyPayload.copy !== "object" ||
      Array.isArray(copyPayload.copy)
    ) {
      throw new Error("Published content API did not return a public content object.");
    }

    console.log(
      `Hostinger is serving commit ${expectedCommit}; PHP auth, public quote, and published content APIs returned expected JSON.`,
    );
    verified = true;
    break;
  } catch (error) {
    lastError = error;
    if (attempt < 12) {
      await new Promise((resolve) => setTimeout(resolve, 10_000));
    }
  }
}

if (!verified) {
  throw new Error(
    `Hostinger deployment verification failed after 12 attempts: ${lastError.message}`,
  );
}
