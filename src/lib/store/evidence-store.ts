import "server-only";
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { FileCheck } from "../passport/status";
import { dataDir, mutateIndex, readIndex, type EvidenceFileMeta } from "./index-store";

/**
 * Evidence files are stored content-addressed: .data/evidence/<sha256>.
 * The passport payload records only the hash (and whether the file may be served publicly).
 * Serving a file is allowed only when a registered passport lists that hash with publicFile=true.
 */
export const MAX_EVIDENCE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_MEDIA_TYPES = new Set(["application/pdf", "image/png", "image/jpeg", "text/plain"]);

function evidenceDir() {
  return path.join(dataDir(), "evidence");
}
function filePath(sha256: string) {
  if (!/^[0-9a-f]{64}$/.test(sha256)) throw new Error("Invalid hash");
  return path.join(evidenceDir(), sha256);
}

export function sha256OfBytes(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export async function storeEvidence(bytes: Uint8Array, filename: string, mediaType: string, sample = false): Promise<EvidenceFileMeta> {
  if (bytes.byteLength === 0) throw new Error("File is empty");
  if (bytes.byteLength > MAX_EVIDENCE_BYTES) throw new Error("File is larger than 5 MB");
  if (!ALLOWED_MEDIA_TYPES.has(mediaType)) throw new Error("Only PDF, PNG, JPEG or plain-text files are accepted");
  const sha256 = sha256OfBytes(bytes);
  await fs.mkdir(evidenceDir(), { recursive: true });
  await fs.writeFile(filePath(sha256), bytes);
  const meta: EvidenceFileMeta = {
    sha256,
    filename: filename.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "evidence",
    mediaType,
    size: bytes.byteLength,
    uploadedAt: new Date().toISOString(),
    sample,
  };
  await mutateIndex((idx) => {
    idx.evidenceFiles[sha256] = idx.evidenceFiles[sha256] ?? meta;
  });
  return meta;
}

export async function readEvidence(sha256: string): Promise<{ bytes: Buffer; meta: EvidenceFileMeta } | null> {
  const idx = await readIndex();
  const meta = idx.evidenceFiles[sha256];
  if (!meta) return null;
  try {
    return { bytes: await fs.readFile(filePath(sha256)), meta };
  } catch {
    return null;
  }
}

/** Re-hashes each stored file so a swapped or corrupted file is detected, not trusted. */
export async function checkFiles(hashes: string[]): Promise<Record<string, FileCheck>> {
  const out: Record<string, FileCheck> = {};
  for (const h of new Set(hashes)) {
    try {
      const bytes = await fs.readFile(filePath(h));
      out[h] = sha256OfBytes(bytes) === h ? "match" : "mismatch";
    } catch {
      out[h] = "absent";
    }
  }
  return out;
}
