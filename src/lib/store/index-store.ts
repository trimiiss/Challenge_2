import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { config } from "../env";

/**
 * Local index of passports this workspace has registered.
 *
 * The Compellio Registry is the source of truth for passport content, versions and checksums.
 * This file only stores pointers (passport number -> TAR ID) plus operator-private data that must
 * NOT be registered publicly (private notes). Cached values such as `lastKnownVersion` are only
 * used as hints and are always re-read from the Registry before display.
 */
const entrySchema = z.object({
  passportId: z.string(),
  tarId: z.string(),
  title: z.string(),
  createdAt: z.string(),
  lastWriteAt: z.string(),
  lastKnownVersion: z.number().int(),
  lastKnownChecksum: z.string(),
  privateNotes: z.string().optional(),
  seeded: z.boolean().optional(),
});

const evidenceFileSchema = z.object({
  sha256: z.string(),
  filename: z.string(),
  mediaType: z.string(),
  size: z.number(),
  uploadedAt: z.string(),
  sample: z.boolean(),
});

const indexSchema = z.object({
  schema: z.literal(1),
  profile: z
    .object({ tarId: z.string(), checksum: z.string(), registeredAt: z.string(), rootSchemaTarId: z.string().optional() })
    .optional(),
  nextSequence: z.number().int(),
  passports: z.array(entrySchema),
  evidenceFiles: z.record(z.string(), evidenceFileSchema),
});

export type IndexEntry = z.infer<typeof entrySchema>;
export type EvidenceFileMeta = z.infer<typeof evidenceFileSchema>;
export type PassportIndex = z.infer<typeof indexSchema>;

const empty = (): PassportIndex => ({ schema: 1, nextSequence: 1, passports: [], evidenceFiles: {} });

export function dataDir(): string {
  // Runtime data directory, not a build input: keep the bundler from tracing it.
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), config.dataDir);
}
function indexPath(): string {
  return path.join(dataDir(), "index.json");
}

export async function readIndex(): Promise<PassportIndex> {
  try {
    const raw = await fs.readFile(indexPath(), "utf8");
    return indexSchema.parse(JSON.parse(raw));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return empty();
    throw new Error(`Local passport index at ${indexPath()} is unreadable: ${(err as Error).message}`);
  }
}

// Index mutations are serialised in-process to avoid lost updates.
const g = globalThis as unknown as { __reloopIndexLock?: Promise<unknown> };
export async function mutateIndex<T>(fn: (idx: PassportIndex) => T | Promise<T>): Promise<T> {
  const prev = g.__reloopIndexLock ?? Promise.resolve();
  let release!: () => void;
  g.__reloopIndexLock = new Promise<void>((r) => (release = r));
  await prev.catch(() => undefined);
  try {
    const idx = await readIndex();
    const result = await fn(idx);
    await fs.mkdir(dataDir(), { recursive: true });
    const tmp = `${indexPath()}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(indexSchema.parse(idx), null, 2), "utf8");
    await fs.rename(tmp, indexPath());
    return result;
  } finally {
    release();
  }
}

export async function findEntry(passportId: string): Promise<IndexEntry | undefined> {
  return (await readIndex()).passports.find((p) => p.passportId === passportId);
}

export async function findEntryByTarId(tarId: string): Promise<IndexEntry | undefined> {
  return (await readIndex()).passports.find((p) => p.tarId === tarId);
}
