import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const EPHEMERAL_FALLBACK = randomBytes(32).toString("hex");

function getSigningKey() {
  return process.env.SIGNING_SECRET || process.env.N8N_SECRET || EPHEMERAL_FALLBACK;
}

/**
 * Computes an HMAC-SHA256 hex signature for a purpose-scoped JSON payload.
 */
export function signPayload(purpose, data) {
  const payload = `${purpose}:${JSON.stringify(data)}`;
  return createHmac("sha256", getSigningKey()).update(payload).digest("hex");
}

/**
 * Verifies an HMAC-SHA256 hex signature in constant time.
 */
export function verifyPayload(purpose, data, signature) {
  if (typeof signature !== "string" || !/^[0-9a-f]{64}$/i.test(signature)) {
    return false;
  }
  const expected = signPayload(purpose, data);
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
