import "server-only";
import { createPassport, updatePassport } from "../services/passports";
import { storeEvidence } from "../store/evidence-store";
import { mutateIndex, readIndex } from "../store/index-store";
import { completeDevice, historyDeviceV1, historyDeviceV2, historyDeviceV3, incompleteDevice } from "./devices";
import { SAMPLE_FILES, type SampleKey } from "./samples";

export interface SeedReport {
  skipped: boolean;
  created: Array<{ passportId: string; tarId: string; version: number; label: string }>;
  message: string;
}

/**
 * Registers the three demo passports ONE AT A TIME (the Registry does not support
 * parallel registrations). With `replace`, previously seeded entries are removed from the
 * local index first; their TARs stay in the Registry (TARs cannot be deleted) but are no
 * longer listed. Passports the operator created by hand are never touched.
 */
export async function seedDemo(opts: { replace?: boolean } = {}): Promise<SeedReport> {
  const idx = await readIndex();
  const alreadySeeded = idx.passports.filter((p) => p.seeded);
  if (alreadySeeded.length > 0 && !opts.replace) {
    return { skipped: true, created: [], message: `Demo data already present (${alreadySeeded.length} passports). Use "Reseed" to register a fresh set.` };
  }
  if (opts.replace) {
    await mutateIndex((i) => {
      i.passports = i.passports.filter((p) => !p.seeded);
    });
  }

  const hashes = {} as Record<SampleKey, string>;
  for (const [key, f] of Object.entries(SAMPLE_FILES) as Array<[SampleKey, { filename: string; text: string }]>) {
    const meta = await storeEvidence(new TextEncoder().encode(f.text), f.filename, "text/plain", true);
    hashes[key] = meta.sha256;
  }

  const created: SeedReport["created"] = [];
  const markSeeded = (passportId: string) =>
    mutateIndex((i) => {
      const e = i.passports.find((p) => p.passportId === passportId);
      if (e) e.seeded = true;
    });

  const a = await createPassport(completeDevice(hashes));
  await markSeeded(a.passportId);
  created.push({ passportId: a.passportId, tarId: a.tar.id, version: a.tar.version, label: "Complete passport" });

  const b = await createPassport(incompleteDevice(hashes));
  await markSeeded(b.passportId);
  created.push({ passportId: b.passportId, tarId: b.tar.id, version: b.tar.version, label: "Missing evidence" });

  const c1 = await createPassport(historyDeviceV1(hashes));
  await markSeeded(c1.passportId);
  const c2 = await updatePassport(c1.passportId, historyDeviceV2(hashes), c1.tar.version);
  const c3 = await updatePassport(c1.passportId, historyDeviceV3(hashes), c2.tar.version);
  created.push({ passportId: c1.passportId, tarId: c3.tar.id, version: c3.tar.version, label: "Version history (3 versions)" });

  return { skipped: false, created, message: `Registered ${created.length} demo passports (5 Registry writes, sequential).` };
}
