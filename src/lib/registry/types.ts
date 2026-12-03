import { z } from "zod";

/**
 * TAR (Tokenised Asset Record) as returned by the Compellio Registry API (DCAP.Web).
 * Shape confirmed from the DCAP.Web source (RestApi/Models/V1/TAR.cs) and README examples:
 *   { id, receipt, data, checksum, version, _sdHashes }
 * Example id: "urn:tar:eip155.31337:5fbdb2315678afecb367f032d93f642f64180aa3"
 * Example checksum: "0x233C42EFBDDA44718E1594E0819A67D15F6A3319C1EDC2E92D2DBA0241A78050"
 */
export const TAR_ID_PATTERN = /^urn:tar:eip155\.(\d+):(0x)?([0-9a-fA-F]{40})$/;

export const tarSchema = z.object({
  id: z.string().regex(TAR_ID_PATTERN, "Unexpected TAR id format"),
  receipt: z.string().min(1).optional().nullable(),
  data: z.record(z.string(), z.unknown()),
  checksum: z.string().regex(/^(0x)?[0-9a-fA-F]{64}$/, "Checksum must be a 32-byte hex string"),
  version: z.number().int().positive(),
  _sdHashes: z.unknown().optional().nullable(),
});

export type Tar = z.infer<typeof tarSchema>;

export interface ParsedTarId {
  urn: string;
  chainId: number;
  /** 0x-prefixed, lower-case contract address (for chain calls) */
  address: `0x${string}`;
  /** The address segment exactly as it appears in the URN (with or without 0x). */
  urnAddress: string;
}

export function parseTarId(id: string): ParsedTarId | null {
  const m = TAR_ID_PATTERN.exec(id);
  if (!m) return null;
  return { urn: id, chainId: Number(m[1]), address: `0x${m[3].toLowerCase()}`, urnAddress: `${m[2] ?? ""}${m[3]}` };
}

/**
 * Builds the URN back from public route params. The address segment is kept exactly as given
 * because the Registry matches TAR IDs as exact strings. The local DCAP.Web image returns
 * ids like "urn:tar:eip155.31337:0x5fbd…" (with 0x); the README examples omit the 0x.
 */
export function tarIdFrom(chainId: number | string, urnAddress: string): string {
  return `urn:tar:eip155.${chainId}:${urnAddress}`;
}

export function normaliseChecksum(c: string): string {
  return c.replace(/^0x/i, "").toLowerCase();
}
