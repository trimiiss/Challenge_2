import { z } from "zod";

/**
 * ReLoop Passport payload, version 1.
 *
 * This JSON is what gets registered as a TAR in the Compellio Registry. It is PUBLIC:
 * anyone who knows the TAR ID can read it from the Registry. Never put private notes,
 * personal data or private document URLs in it. Private operator notes live in the local
 * index only (see src/lib/store/index-store.ts).
 */

export const PASSPORT_TYPE = "reloop:RefurbishedDevicePassport";
export const PASSPORT_SCHEMA_VERSION = "1.0";

export const DEVICE_CATEGORIES = ["laptop", "desktop", "all-in-one", "tablet", "other"] as const;
export const GRADES = ["A", "B", "C", "D"] as const;
export const WARRANTY_STATUSES = ["active", "expired", "none", "unknown"] as const;

export const COMPONENT_TYPES = ["cpu", "memory", "storage", "battery", "display", "keyboard", "chassis", "charger", "other"] as const;
/** How a component claim is supported. */
export const CLAIM_SOURCES = ["declared-by-operator", "manufacturer-spec", "test-report", "unknown"] as const;

export const EVENT_TYPES = [
  "manufactured",
  "received",
  "inspected",
  "refurbished",
  "repaired",
  "component-replaced",
  "quality-checked",
  "resold",
  "recycled",
] as const;

export const EVIDENCE_KINDS = ["inspection-report", "repair-record", "warranty-document", "supplier-declaration", "test-log", "photo", "other"] as const;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const isoDateTime = z.string().refine((s) => !Number.isNaN(Date.parse(s)), "Invalid date/time");
const text = (max: number) => z.string().trim().max(max);
const req = (max: number) => z.string().trim().min(1, "Required").max(max);

export const evidenceSchema = z.object({
  id: req(40),
  title: req(140),
  kind: z.enum(EVIDENCE_KINDS),
  issuedBy: req(120),
  issuedOn: isoDate.optional(),
  /** If the evidence stops being valid (e.g. a warranty document). */
  expiresOn: isoDate.optional(),
  /** SHA-256 of the evidence file, when a file was attached. Lets readers check a file they receive. */
  sha256: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  mediaType: text(80).optional(),
  /** Whether the file itself may be downloaded from the public page. */
  publicFile: z.boolean(),
  /** True when this is fictional sample evidence created for the demo. */
  sample: z.boolean(),
  /** Free-text, public description of what the evidence shows. */
  summary: text(400).optional(),
});

export const componentSchema = z.object({
  id: req(40),
  type: z.enum(COMPONENT_TYPES),
  name: req(120),
  detail: text(240).optional(),
  source: z.enum(CLAIM_SOURCES),
  /** Original, replaced during refurbishment, or new. */
  originality: z.enum(["original", "replaced", "added", "unknown"]),
  evidenceIds: z.array(req(40)).max(10),
  /** Material notes are illustrative only unless backed by evidence. */
  materialsNote: text(240).optional(),
});

export const lifecycleEventSchema = z.object({
  id: req(40),
  type: z.enum(EVENT_TYPES),
  timestamp: isoDateTime,
  actor: req(120),
  note: text(500),
  evidenceIds: z.array(req(40)).max(10),
});

const passportBaseSchema = z.object({
    "@context": z.string().min(1),
    "@type": z.literal(PASSPORT_TYPE),
    schemaVersion: z.literal(PASSPORT_SCHEMA_VERSION),
    /** Stable, human-facing passport number, e.g. RLP-2026-0001. */
    passportId: z.string().regex(/^RLP-\d{4}-\d{4}$/),
    demo: z.boolean(),
    issuer: z.object({ name: req(120), location: text(120).optional() }),
    product: z.object({
      name: req(140),
      brand: req(80),
      model: req(120),
      category: z.enum(DEVICE_CATEGORIES),
      /** A demo/product identifier. Never a real serial number in the demo. */
      productIdentifier: req(80),
      manufactureYear: z.number().int().min(1990).max(2100).optional(),
      countryOfManufacture: text(80).optional(),
      originNote: text(400).optional(),
    }),
    condition: z.object({
      grade: z.enum(GRADES),
      summary: req(400),
      batteryHealthPercent: z.number().int().min(0).max(100).optional(),
    }),
    refurbishment: z.object({ date: isoDate.optional(), by: text(120).optional() }),
    warranty: z.object({
      status: z.enum(WARRANTY_STATUSES),
      provider: text(120).optional(),
      expiresOn: isoDate.optional(),
      terms: text(400).optional(),
    }),
    components: z.array(componentSchema).max(30),
    lifecycle: z.array(lifecycleEventSchema).max(60),
    evidence: z.array(evidenceSchema).max(30),
    endOfLife: z.object({
      repairGuidance: text(600).optional(),
      recyclingGuidance: text(600).optional(),
      takeBack: text(300).optional(),
    }),
    /** ISO timestamp of this revision, set by the server. */
    revisedAt: isoDateTime,
    /** Short public description of what changed in this revision. */
    revisionNote: text(240).optional(),
});

type RefData = {
  evidence: Array<{ id: string }>;
  components: Array<{ evidenceIds: string[] }>;
  lifecycle: Array<{ evidenceIds: string[] }>;
};

/** Evidence ids must be unique and every reference must point to existing evidence. */
function checkEvidenceRefs(p: RefData, ctx: z.RefinementCtx) {
  const ids = new Set(p.evidence.map((e) => e.id));
  if (ids.size !== p.evidence.length) ctx.addIssue({ code: "custom", message: "Duplicate evidence id", path: ["evidence"] });
  const check = (refs: string[], path: (string | number)[]) =>
    refs.forEach((r, i) => {
      if (!ids.has(r)) ctx.addIssue({ code: "custom", message: `Unknown evidence reference "${r}"`, path: [...path, i] });
    });
  p.components.forEach((c, i) => check(c.evidenceIds, ["components", i, "evidenceIds"]));
  p.lifecycle.forEach((e, i) => check(e.evidenceIds, ["lifecycle", i, "evidenceIds"]));
}

export const passportPayloadSchema = passportBaseSchema.superRefine(checkEvidenceRefs);

export type PassportPayload = z.infer<typeof passportPayloadSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type Component = z.infer<typeof componentSchema>;
export type LifecycleEvent = z.infer<typeof lifecycleEventSchema>;

/**
 * What the operator form submits. The server adds @context, @type, schemaVersion,
 * passportId and revisedAt, so the client cannot forge them.
 */
const s = passportBaseSchema.shape;
export const passportInputSchema = z
  .object({
    issuer: s.issuer,
    product: s.product,
    condition: s.condition,
    refurbishment: s.refurbishment,
    warranty: s.warranty,
    components: s.components,
    lifecycle: s.lifecycle,
    evidence: s.evidence,
    endOfLife: s.endOfLife,
    demo: z.boolean(),
    revisionNote: text(240).optional(),
    /** Private, never registered. Stored in the local index only. */
    privateNotes: text(2000).optional(),
  })
  .superRefine(checkEvidenceRefs);

export type PassportInput = z.infer<typeof passportInputSchema>;

export const EVENT_LABELS: Record<(typeof EVENT_TYPES)[number], string> = {
  manufactured: "Manufactured",
  received: "Received by refurbisher",
  inspected: "Inspected",
  refurbished: "Refurbished",
  repaired: "Repaired",
  "component-replaced": "Component replaced",
  "quality-checked": "Quality checked",
  resold: "Resold",
  recycled: "Recycled",
};

export const EVIDENCE_KIND_LABELS: Record<(typeof EVIDENCE_KINDS)[number], string> = {
  "inspection-report": "Inspection report",
  "repair-record": "Repair record",
  "warranty-document": "Warranty document",
  "supplier-declaration": "Supplier declaration",
  "test-log": "Test log",
  photo: "Photo",
  other: "Other document",
};

export const SOURCE_LABELS: Record<(typeof CLAIM_SOURCES)[number], string> = {
  "declared-by-operator": "Declared by operator",
  "manufacturer-spec": "Manufacturer specification",
  "test-report": "Test report",
  unknown: "Source unknown",
};
