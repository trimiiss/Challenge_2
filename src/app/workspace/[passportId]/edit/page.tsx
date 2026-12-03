import Link from "next/link";
import { notFound } from "next/navigation";
import { PassportForm } from "@/components/PassportForm";
import type { PassportInput } from "@/lib/passport/schema";
import { toRegistryError } from "@/lib/registry/errors";
import { getPassportView } from "@/lib/services/passports";
import { findEntry } from "@/lib/store/index-store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Update passport" };

export default async function EditPassportPage({ params }: { params: Promise<{ passportId: string }> }) {
  const { passportId } = await params;
  const entry = await findEntry(passportId);
  if (!entry) notFound();

  let view;
  try {
    view = await getPassportView(entry.tarId);
  } catch (e) {
    return (
      <div role="alert" className="rounded-xl border border-bad/25 bg-bad-soft p-4 text-sm text-bad">
        <p className="font-semibold">Cannot edit: the current version could not be read from the Registry.</p>
        <p className="mt-1">{toRegistryError(e).toUserMessage()}</p>
      </div>
    );
  }
  const p = view.passport;
  if (!p) {
    return <p className="text-sm text-bad">This TAR is not a valid ReLoop passport and cannot be edited here.</p>;
  }

  // Start the form from the latest Registry version (not from any local cache).
  const initial: PassportInput = {
    demo: p.demo,
    issuer: p.issuer,
    product: p.product,
    condition: p.condition,
    refurbishment: p.refurbishment,
    warranty: p.warranty,
    components: p.components,
    lifecycle: p.lifecycle,
    evidence: p.evidence,
    endOfLife: p.endOfLife,
    revisionNote: undefined,
    privateNotes: entry.privateNotes,
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/workspace/${passportId}`} className="text-sm text-ink-3 hover:text-ink">
          ← {passportId}
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Update {p.product.name}</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-3">
          Editing version {view.tar.version} as read from the Registry. Saving sends a PUT to the Registry, which adds version {view.tar.version + 1}. Earlier
          versions remain readable by anyone.
        </p>
      </div>
      <PassportForm mode={{ kind: "update", passportId, expectedVersion: view.tar.version }} initial={initial} />
    </div>
  );
}
