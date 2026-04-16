/**
 * Primitives for OTP code generation and hashing.
 *
 * Uses Web Crypto (available in Workers runtime). Codes are numeric for UX
 * and are hashed at rest, so a KV snapshot cannot reveal a live OTP.
 */

/**
 * Generate a random numeric code of the requested length using rejection
 * sampling over `crypto.getRandomValues` so digits are uniformly distributed.
 */
export function generateNumericCode(length: number): string {
  if (length <= 0) {
    throw new Error("OTP length must be positive");
  }

  const digits: number[] = [];
  const buffer = new Uint8Array(length * 2);

  while (digits.length < length) {
    crypto.getRandomValues(buffer);
    for (let i = 0; i < buffer.length && digits.length < length; i++) {
      const byte = buffer[i]!;
      // Reject values that would bias the modulo (250..255).
      if (byte < 250) {
        digits.push(byte % 10);
      }
    }
  }

  return digits.join("");
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Constant-time comparison of two strings of equal length. Returns `false`
 * immediately when lengths differ (length leakage is acceptable here since
 * hash length is fixed).
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}
