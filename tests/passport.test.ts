import { describe, expect, it } from "vitest";
import { describeChanges } from "../src/lib/passport/diff";
import { PASSPORT_SCHEMA_VERSION, PASSPORT_TYPE, passportInputSchema, passportPayloadSchema, type PassportInput, type PassportPayload } from "../src/lib/passport/schema";
import { claimStatus, evidenceIndex, evidenceStatus, findGaps } from "../src/lib/passport/status";
import { completeDevice, historyDeviceV1, historyDeviceV2, incompleteDevice } from "../src/lib/seed/devices";
import type { SampleKey } from "../src/lib/seed/samples";

const H = (c: string) => c.repeat(64);
const hashes: Record<SampleKey, string> = {
  inspectionA: H("1"),
  repairA: H("2"),
  qcA: H("3"),
  warrantyA: H("4"),
  supplierB: H("5"),
  inspectionC: H("6"),
  repairC: H("7"),
};

function toPayload(input: PassportInput, id = "RLP-2026-0001"): PassportPayload {
  const { privateNotes: _privateNotes, ...rest } = input;
  void _privateNotes;
  return passportPayloadSchema.parse({
    ...rest,
    "@context": "urn:tar:eip155.31337:" + "a".repeat(40),
    "@type": PASSPORT_TYPE,
    schemaVersion: PASSPORT_SCHEMA_VERSION,
    passportId: id,
    revisedAt: "2026-11-30T10:00:00.000Z",
  });
}

const TODAY = new Date("2026-11-30T12:00:00Z");

describe("passport payload validation", () => {
  it("accepts all seed devices", () => {
    for (const d of [completeDevice(hashes), incompleteDevice(hashes), historyDeviceV1(hashes), historyDeviceV2(hashes)]) {
      expect(passportInputSchema.safeParse(d).success).toBe(true);
      expect(() => toPayload(d)).not.toThrow();
    }
  });

  it("rejects missing required fields and bad formats", () => {
    const d = completeDevice(hashes);
    expect(passportInputSchema.safeParse({ ...d, product: { ...d.product, name: "" } }).success).toBe(false);
    expect(passportInputSchema.safeParse({ ...d, condition: { ...d.condition, grade: "S" } }).success).toBe(false);
    expect(passportInputSchema.safeParse({ ...d, condition: { ...d.condition, batteryHealthPercent: 140 } }).success).toBe(false);
    expect(passportInputSchema.safeParse({ ...d, warranty: { ...d.warranty, expiresOn: "12/10/2027" } }).success).toBe(false);
  });

  it("rejects references to evidence that does not exist", () => {
    const d = completeDevice(hashes);
    const bad = { ...d, lifecycle: [{ ...d.lifecycle[0], evidenceIds: ["e-ghost"] }] };
    expect(() => toPayload(bad)).toThrow(/Unknown evidence reference/);
  });

  it("never carries private notes into the registered payload", () => {
    const d = completeDevice(hashes);
    expect(d.privateNotes).toBeTruthy();
    const p = toPayload(d) as unknown as Record<string, unknown>;
    expect(p.privateNotes).toBeUndefined();
    expect(JSON.stringify(p)).not.toContain("NOT shown publicly");
  });
});

describe("trust statuses", () => {
  it("labels evidence honestly", () => {
    const p = toPayload(completeDevice(hashes));
    const insp = p.evidence.find((e) => e.id === "e-insp")!;
    expect(evidenceStatus(insp, { [insp.sha256!]: "match" }, TODAY)).toBe("checksum-verified");
    expect(evidenceStatus(insp, { [insp.sha256!]: "mismatch" }, TODAY)).toBe("file-mismatch");
    expect(evidenceStatus(insp, {}, TODAY)).toBe("attached-unreviewed");
    expect(evidenceStatus({ ...insp, publicFile: false }, { [insp.sha256!]: "match" }, TODAY)).toBe("attached-unreviewed");
    expect(evidenceStatus({ ...insp, sha256: undefined }, {}, TODAY)).toBe("declared");
    expect(evidenceStatus({ ...insp, expiresOn: "2026-01-01" }, { [insp.sha256!]: "match" }, TODAY)).toBe("expired");
  });

  it("marks repairs without evidence as missing, and plain events as declared", () => {
    const p = toPayload(incompleteDevice(hashes));
    const idx = evidenceIndex(p);
    const repair = p.lifecycle.find((e) => e.type === "repaired")!;
    const received = p.lifecycle.find((e) => e.type === "received")!;
    expect(claimStatus(repair.evidenceIds, idx, {}, true, TODAY)).toBe("missing");
    expect(claimStatus([], idx, {}, false, TODAY)).toBe("declared");
    // private supplier declaration: attached but not public -> not "verified"
    expect(claimStatus(received.evidenceIds, idx, { [hashes.supplierB]: "match" }, false, TODAY)).toBe("attached-unreviewed");
  });

  it("finds gaps in the incomplete device and none of the warnings in the complete one", () => {
    const gapsB = findGaps(toPayload(incompleteDevice(hashes)), TODAY);
    const msgs = gapsB.map((g) => g.message).join("\n");
    expect(msgs).toMatch(/No evidence attached to "repaired"/);
    expect(msgs).toMatch(/No inspection or quality check/);
    expect(msgs).toMatch(/Warranty is marked active but has no end date/);
    const gapsA = findGaps(toPayload(completeDevice(hashes)), TODAY);
    expect(gapsA.filter((g) => g.severity === "warning")).toEqual([]);
  });
});

describe("version diff", () => {
  it("describes what changed between Registry versions", () => {
    const v1 = toPayload(historyDeviceV1(hashes));
    const v2 = toPayload(historyDeviceV2(hashes));
    const changes = describeChanges(v1, v2);
    expect(changes).toContain("Grade: “C” → “B”");
    expect(changes).toContain("Warranty status: “none” → “active”");
    expect(changes.some((c) => c.startsWith("Lifecycle event added: Component replaced"))).toBe(true);
    expect(changes).toContain("Evidence added: Repair record: keyboard and battery");
    expect(changes.some((c) => c.startsWith("Component changed: Keyboard"))).toBe(true);
  });
  it("returns nothing for identical versions", () => {
    const v1 = toPayload(historyDeviceV1(hashes));
    expect(describeChanges(v1, v1)).toEqual([]);
  });
});
