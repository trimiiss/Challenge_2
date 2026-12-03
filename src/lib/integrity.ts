import canonicalize from "canonicalize";

/**
 * RFC 8785 JSON Canonicalization Scheme (JCS) via the `canonicalize` package
 * (reference implementation by one of the RFC authors). Works in Node and browsers.
 */
export function canonicalJson(value: unknown): string {
  const out = canonicalize(value);
  if (typeof out !== "string") throw new Error("Value cannot be canonicalised as JSON");
  return out;
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** SHA-256 of a UTF-8 string using Web Crypto (available in Node 18+ and all modern browsers). */
export async function sha256Hex(text: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return toHex(digest);
}

/** SHA-256(JCS(payload)) as lower-case hex without 0x. */
export async function payloadChecksum(payload: unknown): Promise<string> {
  return sha256Hex(canonicalJson(payload));
}

export type CheckResult = "MATCH" | "MISMATCH" | "UNAVAILABLE";

export function compareChecksums(computed: string | null | undefined, recorded: string | null | undefined): CheckResult {
  if (!computed || !recorded) return "UNAVAILABLE";
  const a = computed.replace(/^0x/i, "").toLowerCase();
  const b = recorded.replace(/^0x/i, "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(a) || !/^[0-9a-f]{64}$/.test(b)) return "UNAVAILABLE";
  return a === b ? "MATCH" : "MISMATCH";
}
