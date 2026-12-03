import type { PassportInput } from "../passport/schema";
import type { SampleKey } from "./samples";

type Hashes = Record<SampleKey, string>;

const ISSUER = { name: "ReLoop Demo Refurbishers (fictional)", location: "Prishtina, Kosovo" };
const EOL = {
  repairGuidance:
    "Battery, SSD and RAM are user-replaceable with a standard Phillips screwdriver. Spare parts and repair: contact the refurbisher listed above (demo).",
  recyclingGuidance:
    "Do not put in household waste. Remove the battery if you can, and hand the device to an e-waste (WEEE) collection point. Lithium batteries go to a battery collection bin.",
  takeBack: "The refurbisher takes the device back for repair, parts harvesting or recycling (demo offer).",
};

/** 1 — Complete passport: every step has evidence; files are public. */
export function completeDevice(h: Hashes): PassportInput {
  return {
    demo: true,
    issuer: ISSUER,
    product: {
      name: "Norda Book 14 G3 (refurbished)",
      brand: "Norda (fictional brand)",
      model: "Book 14 G3",
      category: "laptop",
      productIdentifier: "NB14-DEMO-0001",
      manufactureYear: 2022,
      countryOfManufacture: "China (declared on device label)",
      originNote: "Ex-corporate lease return, one previous business user (declared by supplier).",
    },
    condition: {
      grade: "A",
      summary: "Like new. Light scratches on the lid only. New battery fitted. Full data wipe and clean OS install.",
      batteryHealthPercent: 100,
    },
    refurbishment: { date: "2026-10-10", by: "ReLoop Demo Refurbishers (fictional)" },
    warranty: { status: "active", provider: "ReLoop Demo Refurbishers (fictional)", expiresOn: "2027-10-12", terms: "12 months parts and labour; battery 6 months." },
    components: [
      { id: "c-cpu", type: "cpu", name: "Quad-core x86 processor", detail: "4 cores / 8 threads, 2.4 GHz base", source: "manufacturer-spec", originality: "original", evidenceIds: [] },
      { id: "c-ram", type: "memory", name: "16 GB DDR4 RAM", source: "test-report", originality: "original", evidenceIds: ["e-insp"] },
      { id: "c-ssd", type: "storage", name: "512 GB NVMe SSD", detail: "9 % wear at intake", source: "test-report", originality: "original", evidenceIds: ["e-insp"] },
      {
        id: "c-bat",
        type: "battery",
        name: "3-cell Li-ion battery, 50 Wh (compatible)",
        detail: "Replaced 2026-10-08",
        source: "test-report",
        originality: "replaced",
        evidenceIds: ["e-repair"],
        materialsNote: "Lithium-ion cell. Illustrative only: no material composition data from the cell maker.",
      },
      { id: "c-disp", type: "display", name: "14\" FHD IPS display", source: "test-report", originality: "original", evidenceIds: ["e-insp"] },
      {
        id: "c-chassis",
        type: "chassis",
        name: "Aluminium top cover, plastic base",
        source: "declared-by-operator",
        originality: "original",
        evidenceIds: [],
        materialsNote: "Declared from visual inspection; no material analysis.",
      },
    ],
    lifecycle: [
      { id: "ev-mfg", type: "manufactured", timestamp: "2022-03-01T00:00:00.000Z", actor: "Norda (fictional brand)", note: "Month of manufacture from device label (declared).", evidenceIds: [] },
      { id: "ev-recv", type: "received", timestamp: "2026-10-05T09:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Received in a lot of 12 ex-lease laptops.", evidenceIds: [] },
      { id: "ev-insp", type: "inspected", timestamp: "2026-10-06T10:30:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Full incoming inspection. Battery at 71 %, replacement recommended.", evidenceIds: ["e-insp"] },
      { id: "ev-bat", type: "component-replaced", timestamp: "2026-10-08T14:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Battery replaced with new compatible cell. Old battery sent for recycling.", evidenceIds: ["e-repair"] },
      { id: "ev-qc", type: "quality-checked", timestamp: "2026-10-10T16:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "2-hour stress test, battery rundown test, data wipe verified.", evidenceIds: ["e-qc"] },
      { id: "ev-refurb", type: "refurbished", timestamp: "2026-10-10T17:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Cleaned, clean OS install, graded A.", evidenceIds: ["e-qc"] },
    ],
    evidence: [
      { id: "e-insp", title: "Incoming inspection report", kind: "inspection-report", issuedBy: "ReLoop Demo Refurbishers", issuedOn: "2026-10-06", sha256: h.inspectionA, mediaType: "text/plain", publicFile: true, sample: true, summary: "Bench test of all functions at intake." },
      { id: "e-repair", title: "Battery replacement record", kind: "repair-record", issuedBy: "ReLoop Demo Refurbishers", issuedOn: "2026-10-08", sha256: h.repairA, mediaType: "text/plain", publicFile: true, sample: true },
      { id: "e-qc", title: "Final quality check log", kind: "test-log", issuedBy: "ReLoop Demo Refurbishers", issuedOn: "2026-10-10", sha256: h.qcA, mediaType: "text/plain", publicFile: true, sample: true },
      { id: "e-warranty", title: "Refurbisher warranty card", kind: "warranty-document", issuedBy: "ReLoop Demo Refurbishers", issuedOn: "2026-10-12", expiresOn: "2027-10-12", sha256: h.warrantyA, mediaType: "text/plain", publicFile: true, sample: true },
    ],
    endOfLife: EOL,
    revisionNote: "Initial passport after refurbishment.",
    privateNotes: "Demo private note: bought in lot #L-12 for €95/unit. NOT shown publicly.",
  };
}

/** 2 — Incomplete passport: repairs recorded without evidence, warranty without end date. */
export function incompleteDevice(h: Hashes): PassportInput {
  return {
    demo: true,
    issuer: ISSUER,
    product: {
      name: "Vela ProBook 15 (refurbished)",
      brand: "Vela (fictional brand)",
      model: "ProBook 15",
      category: "laptop",
      productIdentifier: "VP15-DEMO-0002",
      originNote: "Bought in a mixed lot; origin details not available.",
    },
    condition: { grade: "B", summary: "Good working order. Visible wear on palm rest; small dent on one corner." },
    refurbishment: { date: "2026-11-02", by: "ReLoop Demo Refurbishers (fictional)" },
    warranty: { status: "active", provider: "ReLoop Demo Refurbishers (fictional)", terms: "6 months (end date not yet recorded)." },
    components: [
      { id: "c-ram", type: "memory", name: "8 GB DDR4 RAM", source: "declared-by-operator", originality: "original", evidenceIds: [] },
      { id: "c-ssd", type: "storage", name: "256 GB SATA SSD", source: "declared-by-operator", originality: "replaced", evidenceIds: [], detail: "Replaced HDD with SSD" },
      { id: "c-bat", type: "battery", name: "4-cell Li-ion battery", source: "unknown", originality: "unknown", evidenceIds: [] },
    ],
    lifecycle: [
      { id: "ev-recv", type: "received", timestamp: "2026-10-28T09:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Received from a fictional leasing supplier.", evidenceIds: ["e-supplier"] },
      { id: "ev-rep", type: "repaired", timestamp: "2026-10-30T11:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Hinge tightened, fan cleaned.", evidenceIds: [] },
      { id: "ev-ssd", type: "component-replaced", timestamp: "2026-10-31T15:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "HDD replaced with SSD.", evidenceIds: [] },
      { id: "ev-refurb", type: "refurbished", timestamp: "2026-11-02T12:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "OS reinstalled.", evidenceIds: [] },
    ],
    evidence: [
      { id: "e-supplier", title: "Supplier declaration for lot purchase", kind: "supplier-declaration", issuedBy: "Demo IT Leasing (fictional)", issuedOn: "2026-10-27", sha256: h.supplierB, mediaType: "text/plain", publicFile: false, sample: true, summary: "Supplier's own statement about prior use. File kept private." },
    ],
    endOfLife: { repairGuidance: "Standard screws; SSD and RAM accessible under the bottom cover." },
    revisionNote: "Initial passport (evidence still to be added).",
  };
}

/** 3 — Device with history: v1 at intake, v2 after repair, v3 when resold. */
export function historyDeviceV1(h: Hashes): PassportInput {
  return {
    demo: true,
    issuer: ISSUER,
    product: {
      name: "Arkis Slim 13 (refurbished)",
      brand: "Arkis (fictional brand)",
      model: "Slim 13",
      category: "laptop",
      productIdentifier: "AS13-DEMO-0003",
      manufactureYear: 2021,
      countryOfManufacture: "Taiwan (declared on device label)",
    },
    condition: { grade: "C", summary: "Intake condition: sticky key, weak battery, one stuck pixel. Not yet repaired.", batteryHealthPercent: 64 },
    refurbishment: {},
    warranty: { status: "none" },
    components: [
      { id: "c-kbd", type: "keyboard", name: "Keyboard assembly (original)", source: "test-report", originality: "original", evidenceIds: ["e-insp"], detail: "'E' key sticky" },
      { id: "c-bat", type: "battery", name: "Li-ion battery 45 Wh (original)", source: "test-report", originality: "original", evidenceIds: ["e-insp"], detail: "64 % of design capacity" },
      { id: "c-ssd", type: "storage", name: "256 GB NVMe SSD", source: "test-report", originality: "original", evidenceIds: ["e-insp"] },
      { id: "c-disp", type: "display", name: "13.3\" FHD display", source: "test-report", originality: "original", evidenceIds: ["e-insp"], detail: "1 stuck pixel" },
    ],
    lifecycle: [
      { id: "ev-mfg", type: "manufactured", timestamp: "2021-06-01T00:00:00.000Z", actor: "Arkis (fictional brand)", note: "From device label (declared).", evidenceIds: [] },
      { id: "ev-recv", type: "received", timestamp: "2026-09-14T09:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Trade-in from a private customer (no personal data recorded).", evidenceIds: [] },
      { id: "ev-insp", type: "inspected", timestamp: "2026-09-15T10:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Intake inspection.", evidenceIds: ["e-insp"] },
    ],
    evidence: [
      { id: "e-insp", title: "Incoming inspection report", kind: "inspection-report", issuedBy: "ReLoop Demo Refurbishers", issuedOn: "2026-09-15", sha256: h.inspectionC, mediaType: "text/plain", publicFile: true, sample: true },
    ],
    endOfLife: {
      repairGuidance: "Keyboard is riveted to the top case on this model; repair needs a replacement top-case assembly.",
      recyclingGuidance: "Hand in at an e-waste (WEEE) collection point. Battery to battery collection.",
    },
    revisionNote: "Intake record.",
  };
}

export function historyDeviceV2(h: Hashes): PassportInput {
  const v1 = historyDeviceV1(h);
  return {
    ...v1,
    condition: { grade: "B", summary: "Repaired: new keyboard and battery. One stuck pixel remains (lower right).", batteryHealthPercent: 100 },
    refurbishment: { date: "2026-11-21", by: "ReLoop Demo Refurbishers (fictional)" },
    warranty: { status: "active", provider: "ReLoop Demo Refurbishers (fictional)", expiresOn: "2027-05-21", terms: "6 months parts and labour." },
    components: v1.components.map((c) =>
      c.id === "c-kbd"
        ? { ...c, name: "Keyboard / top-case assembly (compatible, new)", originality: "replaced" as const, evidenceIds: ["e-repair"], detail: "Replaced 2026-11-20" }
        : c.id === "c-bat"
          ? { ...c, name: "Li-ion battery 45 Wh (compatible, new)", originality: "replaced" as const, evidenceIds: ["e-repair"], detail: "Replaced 2026-11-20" }
          : c,
    ),
    lifecycle: [
      ...v1.lifecycle,
      { id: "ev-rep", type: "component-replaced", timestamp: "2026-11-20T13:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Keyboard assembly and battery replaced.", evidenceIds: ["e-repair"] },
      { id: "ev-refurb", type: "refurbished", timestamp: "2026-11-21T15:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Cleaned, data wiped, OS reinstalled, graded B.", evidenceIds: [] },
    ],
    evidence: [
      ...v1.evidence,
      { id: "e-repair", title: "Repair record: keyboard and battery", kind: "repair-record", issuedBy: "ReLoop Demo Refurbishers", issuedOn: "2026-11-20", sha256: h.repairC, mediaType: "text/plain", publicFile: true, sample: true },
    ],
    revisionNote: "Keyboard and battery replaced; regraded B; warranty started.",
  };
}

export function historyDeviceV3(h: Hashes): PassportInput {
  const v2 = historyDeviceV2(h);
  return {
    ...v2,
    lifecycle: [
      ...v2.lifecycle,
      { id: "ev-sold", type: "resold", timestamp: "2026-11-28T11:00:00.000Z", actor: "ReLoop Demo Refurbishers", note: "Sold to a small business buyer (no buyer data recorded).", evidenceIds: [] },
    ],
    revisionNote: "Resold.",
  };
}
