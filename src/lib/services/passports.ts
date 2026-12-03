import "server-only";
import { canonicalJson } from "../integrity";
import { describeChanges } from "../passport/diff";
import {
  PASSPORT_SCHEMA_VERSION,
  PASSPORT_TYPE,
  passportInputSchema,
  passportPayloadSchema,
  type PassportInput,
  type PassportPayload,
} from "../passport/schema";
import { claimStatus, evidenceIndex, evidenceStatus, findGaps, EVIDENCE_EXPECTED, type FileCheck, type Gap, type TrustStatus } from "../passport/status";
import { RegistryError, toRegistryError } from "../registry/errors";
import { submissionDeduper } from "../registry/queue";
import { parseTarId, type Tar } from "../registry/types";
import { checkFiles } from "../store/evidence-store";
import { findEntry, mutateIndex, readIndex, type IndexEntry } from "../store/index-store";
import { config } from "../env";
import { ensureProfile } from "./profile";
import { registry } from "./registry-instance";
import { verifyTar, type Verification } from "./verification";

export class ValidationError extends Error {
  constructor(
    message: string,
    readonly issues: Array<{ path: string; message: string }>,
  ) {
    super(message);
  }
}
export class ConflictError extends Error {}
export class NotFoundError extends Error {}

function validationIssues(err: { issues: Array<{ path: PropertyKey[]; message: string }> }) {
  return err.issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message }));
}

function buildPayload(input: PassportInput, passportId: string, context: string): PassportPayload {
  const payload = {
    "@context": context,
    "@type": PASSPORT_TYPE,
    schemaVersion: PASSPORT_SCHEMA_VERSION,
    passportId,
    demo: input.demo,
    issuer: input.issuer,
    product: input.product,
    condition: input.condition,
    refurbishment: input.refurbishment,
    warranty: input.warranty,
    components: input.components,
    lifecycle: [...input.lifecycle].sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    evidence: input.evidence,
    endOfLife: input.endOfLife,
    revisedAt: new Date().toISOString(),
    ...(input.revisionNote ? { revisionNote: input.revisionNote } : {}),
  };
  const parsed = passportPayloadSchema.safeParse(stripUndefined(payload));
  if (!parsed.success) throw new ValidationError("Passport data is invalid", validationIssues(parsed.error));
  return parsed.data;
}

/** JSON has no `undefined`; remove such keys and empty strings so the registered payload is clean. */
function stripUndefined<T>(v: T): T {
  if (Array.isArray(v)) return v.map(stripUndefined) as T;
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) {
      if (val === undefined || val === "") continue;
      out[k] = stripUndefined(val);
    }
    return out as T;
  }
  return v;
}

function parseInput(raw: unknown): PassportInput {
  const parsed = passportInputSchema.safeParse(stripUndefined(raw));
  if (!parsed.success) throw new ValidationError("Passport data is invalid", validationIssues(parsed.error));
  return parsed.data;
}

function assertEcho(sent: PassportPayload, tar: Tar) {
  if (canonicalJson(sent) !== canonicalJson(tar.data)) {
    throw new RegistryError("malformed", "The Registry stored data that differs from what was sent", {
      detail: "The returned TAR data is not identical to the submitted payload. It has not been treated as a successful registration.",
    });
  }
}

export interface WriteResult {
  passportId: string;
  tar: Tar;
  verification: Verification;
}

export async function createPassport(raw: unknown, idempotencyKey?: string): Promise<WriteResult> {
  const input = parseInput(raw);
  return submissionDeduper.run(idempotencyKey ? `create:${idempotencyKey}` : undefined, async () => {
    const context = await ensureProfile();
    const year = new Date().getUTCFullYear();
    const passportId = await mutateIndex((idx) => {
      const id = `RLP-${year}-${String(idx.nextSequence).padStart(4, "0")}`;
      idx.nextSequence += 1;
      return id;
    });
    const payload = buildPayload(input, passportId, context);
    const tar = await registry().create(payload);
    assertEcho(payload, tar);
    const now = new Date().toISOString();
    await mutateIndex((idx) => {
      idx.passports.push({
        passportId,
        tarId: tar.id,
        title: `${payload.product.brand} ${payload.product.model}`,
        createdAt: now,
        lastWriteAt: now,
        lastKnownVersion: tar.version,
        lastKnownChecksum: tar.checksum,
        ...(input.privateNotes ? { privateNotes: input.privateNotes } : {}),
      });
    });
    return { passportId, tar, verification: await verifyTar(tar) };
  });
}

export async function updatePassport(passportId: string, raw: unknown, expectedVersion: number | undefined, idempotencyKey?: string): Promise<WriteResult> {
  const input = parseInput(raw);
  const entry = await findEntry(passportId);
  if (!entry) throw new NotFoundError(`Passport ${passportId} is not in this workspace's index`);
  return submissionDeduper.run(idempotencyKey ? `update:${passportId}:${idempotencyKey}` : undefined, async () => {
    const latest = await registry().getLatest(entry.tarId);
    if (expectedVersion !== undefined && latest.version !== expectedVersion) {
      throw new ConflictError(
        `This passport is now at version ${latest.version} in the Registry, but your edit was based on version ${expectedVersion}. Reload and apply your change again.`,
      );
    }
    const context = typeof latest.data["@context"] === "string" ? (latest.data["@context"] as string) : await ensureProfile();
    const payload = buildPayload(input, passportId, context);
    if (canonicalJson({ ...payload, revisedAt: "" }) === canonicalJson({ ...latest.data, revisedAt: "" })) {
      throw new ValidationError("Nothing changed", [{ path: "", message: "The passport is identical to the current version. No new version was created." }]);
    }
    const tar = await registry().update(entry.tarId, payload);
    assertEcho(payload, tar);
    if (tar.version <= latest.version) {
      throw new RegistryError("malformed", "Registry did not return a new version", {
        detail: `Expected a version above ${latest.version}, got ${tar.version}.`,
      });
    }
    await mutateIndex((idx) => {
      const e = idx.passports.find((p) => p.passportId === passportId);
      if (e) {
        e.lastKnownVersion = tar.version;
        e.lastKnownChecksum = tar.checksum;
        e.lastWriteAt = new Date().toISOString();
        e.title = `${payload.product.brand} ${payload.product.model}`;
        if (input.privateNotes !== undefined) e.privateNotes = input.privateNotes || undefined;
      }
    });
    return { passportId, tar, verification: await verifyTar(tar) };
  });
}

export async function updatePrivateNotes(passportId: string, notes: string) {
  await mutateIndex((idx) => {
    const e = idx.passports.find((p) => p.passportId === passportId);
    if (!e) throw new NotFoundError(`Passport ${passportId} not found`);
    e.privateNotes = notes.trim().slice(0, 2000) || undefined;
  });
}

// ---------------------------------------------------------------- reading

export interface ClaimView {
  status: TrustStatus;
}
export interface PassportView {
  tar: { id: string; version: number; checksum: string; receipt?: string | null };
  chainId: number | null;
  contractAddress: string | null;
  /** Parsed passport, or null if the Registry data is not a ReLoop passport. */
  passport: PassportPayload | null;
  parseError?: string;
  rawData: Record<string, unknown>;
  verification: Verification;
  evidenceStatuses: Record<string, TrustStatus>;
  componentStatuses: Record<string, TrustStatus>;
  eventStatuses: Record<string, TrustStatus>;
  gaps: Gap[];
  latestVersion: number;
}

export async function getPassportView(tarId: string, version?: number): Promise<PassportView> {
  const reg = registry();
  const latest = await reg.getLatest(tarId);
  const tar = version && version !== latest.version ? await reg.getVersion(tarId, version) : latest;
  return buildView(tar, latest.version);
}

async function buildView(tar: Tar, latestVersion: number, opts: { chain?: boolean } = {}): Promise<PassportView> {
  const parsedId = parseTarId(tar.id);
  const verification = await verifyTar(tar, opts);
  const parsed = passportPayloadSchema.safeParse(tar.data);
  const base = {
    tar: { id: tar.id, version: tar.version, checksum: tar.checksum, receipt: tar.receipt },
    chainId: parsedId?.chainId ?? null,
    contractAddress: parsedId?.address ?? null,
    rawData: tar.data,
    verification,
    latestVersion,
  };
  if (!parsed.success) {
    return {
      ...base,
      passport: null,
      parseError: parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
      evidenceStatuses: {},
      componentStatuses: {},
      eventStatuses: {},
      gaps: [],
    };
  }
  const p = parsed.data;
  const fileChecks: Record<string, FileCheck> = await checkFiles(p.evidence.flatMap((e) => (e.sha256 ? [e.sha256] : [])));
  const byId = evidenceIndex(p);
  const evidenceStatuses = Object.fromEntries(p.evidence.map((e) => [e.id, evidenceStatus(e, fileChecks)]));
  const componentStatuses = Object.fromEntries(
    p.components.map((c) => [c.id, claimStatus(c.evidenceIds, byId, fileChecks, c.originality === "replaced")]),
  );
  const eventStatuses = Object.fromEntries(
    p.lifecycle.map((e) => [e.id, claimStatus(e.evidenceIds, byId, fileChecks, EVIDENCE_EXPECTED.has(e.type))]),
  );
  return { ...base, passport: p, evidenceStatuses, componentStatuses, eventStatuses, gaps: findGaps(p) };
}

export interface HistoryItem {
  version: number;
  checksum?: string;
  revisedAt?: string;
  revisionNote?: string;
  verification?: Verification;
  changes: string[] | null;
  error?: string;
}

export async function getHistory(tarId: string): Promise<{ latestVersion: number; items: HistoryItem[] }> {
  const { latest, versions } = await registry().getHistory(tarId);
  const items: HistoryItem[] = [];
  let prev: PassportPayload | null = null;
  for (const v of versions) {
    if (!v.tar) {
      items.push({ version: v.version, changes: null, error: v.error?.toUserMessage() ?? "Could not read this version." });
      prev = null;
      continue;
    }
    const parsed = passportPayloadSchema.safeParse(v.tar.data);
    const cur = parsed.success ? parsed.data : null;
    items.push({
      version: v.version,
      checksum: v.tar.checksum,
      revisedAt: cur?.revisedAt,
      revisionNote: cur?.revisionNote,
      verification: await verifyTar(v.tar),
      changes: v.version === 1 ? ["Passport created"] : prev && cur ? describeChanges(prev, cur) : null,
    });
    prev = cur;
  }
  return { latestVersion: latest.version, items: items.reverse() };
}

export interface ListItem {
  entry: IndexEntry;
  ok: boolean;
  error?: string;
  version?: number;
  checksum?: string;
  verification?: Verification["overall"];
  gaps?: number;
  grade?: string;
  /** The Registry has a newer version than this workspace last wrote (e.g. another workspace). */
  versionDrift?: boolean;
  productName?: string;
}

/** Reads every indexed passport's latest version from the Registry (sequentially). */
export async function listPassports(): Promise<ListItem[]> {
  const idx = await readIndex();
  const out: ListItem[] = [];
  for (const entry of [...idx.passports].reverse()) {
    try {
      const tar = await registry().getLatest(entry.tarId);
      const v = await buildView(tar, tar.version, { chain: false });
      out.push({
        entry,
        ok: true,
        version: tar.version,
        checksum: tar.checksum,
        verification: v.verification.overall,
        gaps: v.gaps.filter((g) => g.severity === "warning").length,
        grade: v.passport?.condition.grade,
        productName: v.passport?.product.name,
        versionDrift: tar.version !== entry.lastKnownVersion,
      });
    } catch (err) {
      out.push({ entry, ok: false, error: toRegistryError(err).toUserMessage() });
    }
  }
  return out;
}

export function publicPath(tarId: string): string | null {
  const p = parseTarId(tarId);
  return p ? `/passport/${p.chainId}/${p.urnAddress}` : null;
}

export function publicUrl(tarId: string): string | null {
  const path = publicPath(tarId);
  return path ? `${config.publicBaseUrl}${path}` : null;
}
