/**
 * Smoke test against the REAL local Compellio Registry (no mocks).
 *
 *   npm run registry:up   # once
 *   npm run smoke
 *
 * Proves: create -> read latest -> update (new version) -> read v1 and v2 -> verify
 * SHA-256(JCS(data)) against the Registry checksum AND against the TAR smart contract.
 * All writes are sequential. Creates throw-away TARs marked "smoke-test".
 */
import { readOnChainChecksum } from "../src/lib/chain";
import { canonicalJson, compareChecksums, payloadChecksum, sha256Hex } from "../src/lib/integrity";
import { RegistryClient } from "../src/lib/registry/client";
import { RegistryError } from "../src/lib/registry/errors";

const BASE = process.env.COMPELLIO_REGISTRY_BASE_URL ?? "http://localhost:8080/api/v1/TAR";
const RPC = process.env.CHAIN_RPC_URL ?? "http://localhost:8545";

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  console.log(`${ok ? "  PASS" : "  FAIL"}  ${label}${extra ? `  (${extra})` : ""}`);
  if (!ok) failures++;
}

async function main() {
  console.log(`Registry: ${BASE}\nChain RPC: ${RPC || "(disabled)"}\n`);
  const reg = new RegistryClient({ baseUrl: BASE });

  console.log("1. Health");
  const h = await reg.health();
  check("Registry reachable and exposes TAR endpoints", h.reachable && h.swagger, h.message);
  if (!h.reachable) throw new Error("Registry is not running. Start it with: npm run registry:up");

  console.log("\n2. Create (POST)");
  const v1Payload = { kind: "smoke-test", product: "ReLoop smoke laptop", step: 1, createdAt: new Date().toISOString(), note: "Ünïcödé ✓" };
  const t0 = Date.now();
  const created = await reg.create(v1Payload);
  check("POST returned a TAR", !!created.id, `${created.id} in ${Date.now() - t0} ms`);
  check("version is 1", created.version === 1, `got ${created.version}`);
  check("returned data equals sent payload (JCS)", canonicalJson(created.data) === canonicalJson(v1Payload));
  const c1 = await payloadChecksum(created.data);
  check("SHA-256(JCS(data)) == Registry checksum", compareChecksums(c1, created.checksum) === "MATCH", `${created.checksum}`);

  console.log("\n3. Read latest (GET)");
  const read1 = await reg.getLatest(created.id);
  check("GET latest returns same id/version/checksum", read1.id === created.id && read1.version === 1 && read1.checksum === created.checksum);

  console.log("\n4. Update (PUT) creates version 2");
  const v2Payload = { ...v1Payload, step: 2, updatedAt: new Date().toISOString() };
  const updated = await reg.update(created.id, v2Payload);
  check("PUT returned version 2", updated.version === 2, `got ${updated.version}`);
  check("same TAR id", updated.id === created.id);
  const c2 = await payloadChecksum(updated.data);
  check("v2 SHA-256(JCS(data)) == Registry checksum", compareChecksums(c2, updated.checksum) === "MATCH");

  console.log("\n5. History");
  const latest = await reg.getLatest(created.id);
  check("GET latest now returns version 2", latest.version === 2);
  const old = await reg.getVersion(created.id, 1);
  check("version 1 still readable via /version/{id}:1", old.version === 1 && canonicalJson(old.data) === canonicalJson(v1Payload));
  check("version 1 checksum unchanged", old.checksum === created.checksum);

  console.log("\n6. On-chain anchoring (read-only)");
  if (!RPC) {
    console.log("  SKIP  CHAIN_RPC_URL empty");
  } else {
    const ch1 = await readOnChainChecksum(RPC, created.id, 1);
    const ch2 = await readOnChainChecksum(RPC, created.id, 2);
    check("contract getChecksum(0) == SHA-256(JCS(v1))", ch1.ok && compareChecksums(c1, ch1.checksum) === "MATCH", ch1.ok ? ch1.checksum : ch1.reason);
    check("contract getChecksum(1) == SHA-256(JCS(v2))", ch2.ok && compareChecksums(c2, ch2.checksum) === "MATCH", ch2.ok ? ch2.checksum : ch2.reason);
    check("contract totalVersions == 2", ch2.ok && ch2.totalVersions === 2);
  }

  console.log("\n7. Tamper detection");
  const tampered = { ...(latest.data as Record<string, unknown>), product: "ReLoop smoke laptop (edited)" };
  check("edited payload gives MISMATCH", compareChecksums(await payloadChecksum(tampered), latest.checksum) === "MISMATCH");

  console.log("\n8. Error handling");
  try {
    await reg.getLatest("urn:tar:eip155.31337:0000000000000000000000000000000000000001");
    check("unknown TAR id -> not_found", false, "no error thrown");
  } catch (e) {
    check("unknown TAR id -> not_found", e instanceof RegistryError && e.kind === "not_found", (e as Error).message);
  }
  const dead = new RegistryClient({ baseUrl: "http://127.0.0.1:9/api/v1/TAR", readTimeoutMs: 2000 });
  try {
    await dead.getLatest(created.id);
    check("unreachable Registry -> error", false);
  } catch (e) {
    check("unreachable Registry -> unreachable/timeout error", e instanceof RegistryError && ["unreachable", "timeout"].includes(e.kind), (e as RegistryError).kind);
  }

  console.log("\n9. How does this Registry build checksums? (informational)");
  const nonCanonical = '{ "b": 2,  "a": "x" }';
  const res = await fetch(BASE, { method: "POST", headers: { "Content-Type": "application/json" }, body: nonCanonical });
  const t = (await res.json()) as { checksum: string };
  const rawHash = await sha256Hex(nonCanonical);
  const jcsHash = await payloadChecksum(JSON.parse(nonCanonical));
  const mode = compareChecksums(jcsHash, t.checksum) === "MATCH" ? "JCS (RFC 8785)" : compareChecksums(rawHash, t.checksum) === "MATCH" ? "raw request body" : "unknown";
  console.log(`  INFO  For a non-canonical body the Registry checksum matches: ${mode}`);
  console.log("        ReLoop always sends the JCS form, so SHA-256(JCS(payload)) holds either way.");

  console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error("\nSmoke test aborted:", e instanceof RegistryError ? `${e.kind}: ${e.toUserMessage()}` : e);
  process.exit(1);
});
