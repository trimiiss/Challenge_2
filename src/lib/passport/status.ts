import type { Evidence, LifecycleEvent, PassportPayload } from "./schema";

/**
 * Trust labels shown to readers. These deliberately separate:
 *  - data integrity (a hash matches), from
 *  - real-world truth (which nobody in this system has independently checked).
 */
export type TrustStatus =
  | "checksum-verified" // a file/payload is byte-identical to what was registered
  | "attached-unreviewed" // a document is attached, nobody independent has reviewed it
  | "declared" // the operator states it; no document attached
  | "missing" // evidence would be expected but there is none
  | "expired" // the evidence has an expiry date in the past
  | "file-mismatch"; // the stored file no longer matches the registered hash

export const TRUST_LABELS: Record<TrustStatus, string> = {
  "checksum-verified": "Verified by checksum",
  "attached-unreviewed": "Evidence attached — not independently verified",
  declared: "Declared by operator",
  missing: "Missing",
  expired: "Expired",
  "file-mismatch": "File does not match registered hash",
};

export const TRUST_EXPLANATIONS: Record<TrustStatus, string> = {
  "checksum-verified":
    "The file is byte-for-byte the one whose SHA-256 hash is recorded in this passport. This shows the file was not swapped; it does not prove what the document says is true.",
  "attached-unreviewed": "A document is referenced by its hash, but no independent party has reviewed it, and the file is not public.",
  declared: "The refurbisher states this. No supporting document is attached.",
  missing: "This kind of step normally comes with a record (report, log, receipt), but none is attached.",
  expired: "The document's validity date has passed.",
  "file-mismatch": "The stored file's hash differs from the hash recorded in the passport. Treat this evidence as unreliable.",
};

/** Event types where a buyer would reasonably expect a supporting record. */
export const EVIDENCE_EXPECTED: ReadonlySet<LifecycleEvent["type"]> = new Set([
  "inspected",
  "repaired",
  "component-replaced",
  "quality-checked",
]);

export type FileCheck = "match" | "mismatch" | "absent";

export function evidenceStatus(e: Evidence, fileChecks: Record<string, FileCheck>, today = new Date()): TrustStatus {
  if (e.expiresOn && e.expiresOn < today.toISOString().slice(0, 10)) return "expired";
  if (!e.sha256) return "declared";
  const check = fileChecks[e.sha256] ?? "absent";
  if (check === "mismatch") return "file-mismatch";
  if (check === "match" && e.publicFile) return "checksum-verified";
  return "attached-unreviewed";
}

const RANK: TrustStatus[] = ["checksum-verified", "attached-unreviewed", "declared", "expired", "file-mismatch", "missing"];

/** Status of a claim (component or event) from the evidence it references. Best available evidence wins. */
export function claimStatus(
  evidenceIds: string[],
  evidenceById: Map<string, Evidence>,
  fileChecks: Record<string, FileCheck>,
  expectsEvidence: boolean,
  today = new Date(),
): TrustStatus {
  const statuses = evidenceIds
    .map((id) => evidenceById.get(id))
    .filter((e): e is Evidence => !!e)
    .map((e) => evidenceStatus(e, fileChecks, today));
  if (statuses.length === 0) return expectsEvidence ? "missing" : "declared";
  return statuses.sort((a, b) => RANK.indexOf(a) - RANK.indexOf(b))[0];
}

export interface Gap {
  severity: "warning" | "info";
  message: string;
}

/** Things a buyer would want that this passport does not (yet) back up. Shown to operators and readers. */
export function findGaps(p: PassportPayload, today = new Date()): Gap[] {
  const gaps: Gap[] = [];
  const todayStr = today.toISOString().slice(0, 10);

  for (const ev of p.lifecycle) {
    if (EVIDENCE_EXPECTED.has(ev.type) && ev.evidenceIds.length === 0) {
      gaps.push({ severity: "warning", message: `No evidence attached to "${ev.type.replace("-", " ")}" event on ${ev.timestamp.slice(0, 10)}.` });
    }
  }
  if (!p.lifecycle.some((e) => e.type === "inspected" || e.type === "quality-checked")) {
    gaps.push({ severity: "warning", message: "No inspection or quality check is recorded." });
  }
  for (const e of p.evidence) {
    if (e.expiresOn && e.expiresOn < todayStr) gaps.push({ severity: "warning", message: `Evidence "${e.title}" expired on ${e.expiresOn}.` });
  }
  if (p.warranty.status === "active") {
    if (!p.warranty.expiresOn) gaps.push({ severity: "warning", message: "Warranty is marked active but has no end date." });
    if (!p.evidence.some((e) => e.kind === "warranty-document")) gaps.push({ severity: "info", message: "No warranty document is attached." });
  }
  if (p.warranty.status === "active" && p.warranty.expiresOn && p.warranty.expiresOn < todayStr) {
    gaps.push({ severity: "warning", message: `Warranty is marked active but its end date (${p.warranty.expiresOn}) has passed.` });
  }
  if (p.components.length === 0) gaps.push({ severity: "warning", message: "No components are declared." });
  if (p.condition.batteryHealthPercent === undefined && p.components.some((c) => c.type === "battery")) {
    gaps.push({ severity: "info", message: "Battery health is not recorded." });
  }
  if (!p.endOfLife.recyclingGuidance) gaps.push({ severity: "info", message: "No recycling guidance is given." });
  if (!p.product.manufactureYear && !p.product.countryOfManufacture) {
    gaps.push({ severity: "info", message: "Origin (year or country of manufacture) is unknown." });
  }
  return gaps;
}

export function evidenceIndex(p: PassportPayload): Map<string, Evidence> {
  return new Map(p.evidence.map((e) => [e.id, e]));
}
