import "server-only";
import { readOnChainChecksum } from "../chain";
import { config } from "../env";
import { canonicalJson, compareChecksums, payloadChecksum, type CheckResult } from "../integrity";
import type { Tar } from "../registry/types";

export interface Verification {
  /** SHA-256(JCS(data)) computed by this server from the data the Registry returned. */
  computed: string;
  /** Checksum the Registry reports for this version. */
  registryChecksum: string;
  registry: CheckResult;
  /** Checksum stored in the TAR smart contract for this version, if the chain could be read. */
  chainChecksum?: string;
  chain: CheckResult;
  chainNote?: string;
  /** MISMATCH if any comparison mismatches; MATCH if the Registry checksum matches; otherwise UNAVAILABLE. */
  overall: CheckResult;
  /** Canonical (JCS) payload text that was hashed, so anyone can reproduce the check. */
  canonical: string;
  checkedAt: string;
  /** Inputs for the independent in-browser check (TamperTest reads the contract itself). */
  tarId: string;
  version: number;
  publicChainRpcUrl: string;
}

export async function verifyTar(tar: Tar, opts: { chain?: boolean } = {}): Promise<Verification> {
  const canonical = canonicalJson(tar.data);
  const computed = await payloadChecksum(tar.data);
  const registry = compareChecksums(computed, tar.checksum);

  let chain: CheckResult = "UNAVAILABLE";
  let chainChecksum: string | undefined;
  let chainNote: string | undefined;
  if (opts.chain !== false) {
    const reading = await readOnChainChecksum(config.chainRpcUrl, tar.id, tar.version);
    if (reading.ok) {
      chainChecksum = reading.checksum;
      chain = compareChecksums(computed, reading.checksum);
      chainNote = `Read from contract ${reading.address} on chain ${reading.chainId} (${reading.totalVersions} version(s) on-chain).`;
    } else {
      chainNote = reading.reason;
    }
  } else {
    chainNote = "On-chain check skipped for this list view.";
  }

  const overall: CheckResult =
    registry === "MISMATCH" || chain === "MISMATCH" ? "MISMATCH" : registry === "MATCH" ? "MATCH" : "UNAVAILABLE";

  return {
    computed: `0x${computed}`,
    registryChecksum: tar.checksum,
    registry,
    chainChecksum,
    chain,
    chainNote,
    overall,
    canonical,
    checkedAt: new Date().toISOString(),
    tarId: tar.id,
    version: tar.version,
    publicChainRpcUrl: config.publicChainRpcUrl,
  };
}
