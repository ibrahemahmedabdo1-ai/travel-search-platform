import { createHash } from "node:crypto";

const TEST_BASE_URL = "https://api.test.hotelbeds.com";

export type HotelbedsStatus =
  | { configured: false; verified: false; reason: "missing_credentials" }
  | { configured: true; verified: false; reason: "test_environment_only" }
  | { configured: true; verified: true; reason: "test_status_ok"; checkedAt: string }
  | { configured: true; verified: false; reason: "upstream_error"; upstreamStatus?: number };

export async function checkHotelbedsTestStatus(): Promise<HotelbedsStatus> {
  const apiKey = process.env.HOTELBEDS_API_KEY?.trim();
  const secret = process.env.HOTELBEDS_API_SECRET?.trim();

  if (!apiKey || !secret) {
    return { configured: false, verified: false, reason: "missing_credentials" };
  }

  // This readiness probe is deliberately pinned to the evaluation host.
  // Production requests and all booking operations remain disabled here.
  if ((process.env.HOTELBEDS_ENV ?? "test").toLowerCase() !== "test") {
    return { configured: true, verified: false, reason: "test_environment_only" };
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = createHash("sha256")
    .update(apiKey + secret + timestamp)
    .digest("hex");

  try {
    const response = await fetch(`${TEST_BASE_URL}/hotel-api/1.0/status`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Api-key": apiKey,
        "X-Signature": signature,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      return {
        configured: true,
        verified: false,
        reason: "upstream_error",
        upstreamStatus: response.status,
      };
    }

    return {
      configured: true,
      verified: true,
      reason: "test_status_ok",
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return { configured: true, verified: false, reason: "upstream_error" };
  }
}
