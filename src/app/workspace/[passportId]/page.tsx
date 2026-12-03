import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, CheckBadge } from "@/components/Badge";
import { PrivateNotes } from "@/components/PrivateNotes";
import { QrPanel } from "@/components/QrPanel";
import { VerificationPanel } from "@/components/VerificationPanel";
import { config } from "@/lib/env";
import { RegistryError, toRegistryError } from "@/lib/registry/errors";
import { getHistory, getPassportView, publicPath, publicUrl } from "@/lib/services/passports";
import { findEntry } from "@/lib/store/index-store";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ passportId: string }> }) {
  return { title: (await params).passportId };
}

export default async function PassportDetail({ params, searchParams }: { params: Promise<{ passportId: string }>; searchParams: Promise<{ registered?: string }> }) {
  const { passportId } = await params;
  const { registered } = await searchParams;
  const entry = await findEntry(passportId);
  if (!entry) notFound();

  let view: Awaited<ReturnType<typeof getPassportView>> | null = null;
  let history: Awaited<ReturnType<typeof getHistory>> | null = null;
  let error: RegistryError | null = null;
  try {
    view = await getPassportView(entry.tarId);
    history = await getHistory(entry.tarId);
  } catch (e) {
    error = toRegistryError(e);
  }

  const url = publicUrl(entry.tarId);
  const path = publicPath(entry.tarId);
  const isLocalhost = /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(config.publicBaseUrl);
  const p = view?.passport;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/workspace" className="text-sm text-ink-3 hover:text-ink">
          ← Passports
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{p?.product.name ?? entry.title}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-3">
              <span className="mono">{passportId}</span>
              {p ? <Badge tone="neutral">Grade {p.condition.grade}</Badge> : null}
              {view ? <Badge tone="brand">Registry version {view.tar.version}</Badge> : null}
              {p?.demo ? <Badge tone="info">demo data</Badge> : null}
            </div>
          </div>
          <div className="flex gap-2">
            {path ? (
              <Link href={path} target="_blank" className="btn btn-secondary">
                Public page ↗
              </Link>
            ) : null}
            {view && p ? (
              <Link href={`/workspace/${passportId}/edit`} className="btn btn-primary">
                Update → v{view.tar.version + 1}
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      {registered && view ? (
        <div role="status" className="rounded-xl border border-ok/25 bg-ok-soft p-4 text-sm text-ok">
          <strong>Registered.</strong> The Compellio Registry confirmed TAR version {view.tar.version} with checksum{" "}
          <span className="mono">{view.tar.checksum.slice(0, 18)}…</span>
        </div>
      ) : null}

      {error ? (
        <div role="alert" className="rounded-xl border border-bad/25 bg-bad-soft p-4 text-sm text-bad">
          <p className="font-semibold">Could not load this passport from the Registry.</p>
          <p className="mt-1">{error.toUserMessage()}</p>
          <p className="mt-2 text-xs">
            TAR ID on file: <span className="mono">{entry.tarId}</span> · last version written from this workspace: v{entry.lastKnownVersion} (cached hint, not
            verified)
          </p>
        </div>
      ) : null}

      {view ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <section className="card p-5" aria-labelledby="tar-h">
              <h2 id="tar-h" className="text-base font-semibold">
                Compellio Registry record
              </h2>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <Item label="TAR ID" mono value={view.tar.id} wide />
                <Item label="Current version" value={`v${view.tar.version}`} />
                <Item label="Chain / contract" mono value={`${view.chainId} / ${view.contractAddress}`} />
                <Item label="Registry checksum" mono value={view.tar.checksum} wide />
                {view.tar.receipt ? <Item label="Registry receipt" mono value={view.tar.receipt} wide /> : null}
                {p ? <Item label="TAR Profile (@context)" mono value={p["@context"]} wide /> : null}
              </dl>
              {view.parseError ? (
                <p className="mt-3 rounded-lg bg-warn-soft p-3 text-xs text-warn">
                  The Registry data for this TAR is not a valid ReLoop passport ({view.parseError}). It is shown raw below.
                </p>
              ) : null}
            </section>

            <section className="card p-5" aria-labelledby="gaps-h">
              <h2 id="gaps-h" className="text-base font-semibold">
                Missing data and evidence
              </h2>
              {view.gaps.length === 0 ? (
                <p className="mt-2 text-sm text-ok">No gaps found.</p>
              ) : (
                <ul className="mt-3 space-y-1.5 text-sm">
                  {view.gaps.map((g, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Badge tone={g.severity === "warning" ? "warn" : "neutral"}>{g.severity === "warning" ? "Fix" : "Info"}</Badge>
                      <span className="text-ink-2">{g.message}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-ink-3">Buyers see these gaps too, as “Missing” labels on the public page.</p>
            </section>

            <section className="card p-5" aria-labelledby="hist-h">
              <h2 id="hist-h" className="text-base font-semibold">
                Version history <span className="font-normal text-ink-3">· read from the Registry</span>
              </h2>
              <ol className="mt-4 space-y-3">
                {history?.items.map((h) => (
                  <li key={h.version} className="rounded-lg border border-line p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">v{h.version}</span>
                        {h.version === history.latestVersion ? <Badge tone="brand">current</Badge> : null}
                        {h.verification ? <CheckBadge result={h.verification.overall} /> : <CheckBadge result="UNAVAILABLE" />}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-ink-3">
                        {h.revisedAt ? <time dateTime={h.revisedAt}>{new Date(h.revisedAt).toLocaleString()}</time> : null}
                        {path ? (
                          <Link href={`${path}?v=${h.version}`} target="_blank" className="text-brand hover:underline">
                            View v{h.version} ↗
                          </Link>
                        ) : null}
                      </div>
                    </div>
                    {h.revisionNote ? <p className="mt-1 text-sm text-ink-2">“{h.revisionNote}”</p> : null}
                    {h.error ? <p className="mt-1 text-xs text-bad">{h.error}</p> : null}
                    {h.changes && h.changes.length > 0 ? (
                      <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-ink-3">
                        {h.changes.slice(0, 12).map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                        {h.changes.length > 12 ? <li>…and {h.changes.length - 12} more</li> : null}
                      </ul>
                    ) : h.changes === null && !h.error ? (
                      <p className="mt-1 text-xs text-ink-3">Changes cannot be derived reliably for this version.</p>
                    ) : null}
                    {h.checksum ? <p className="mono mt-2 text-[11px] text-ink-3">{h.checksum}</p> : null}
                  </li>
                ))}
              </ol>
            </section>

            <details className="card p-5">
              <summary className="cursor-pointer text-sm font-semibold">Raw TAR data from the Registry (v{view.tar.version})</summary>
              <pre className="mono mt-3 max-h-96 overflow-auto rounded-lg bg-canvas p-3 text-[11px]! whitespace-pre-wrap">{JSON.stringify(view.rawData, null, 2)}</pre>
            </details>
          </div>

          <div className="space-y-6">
            <section className="card p-5" aria-labelledby="qr-h">
              <h2 id="qr-h" className="mb-3 text-base font-semibold">
                QR code
              </h2>
              {url ? <QrPanel url={url} label={passportId} isLocalhost={isLocalhost} /> : <p className="text-sm text-bad">TAR ID cannot be turned into a public link.</p>}
            </section>
            <section className="card p-5" aria-labelledby="ver-h">
              <h2 id="ver-h" className="mb-3 text-base font-semibold">
                Integrity check
              </h2>
              <VerificationPanel v={view.verification} version={view.tar.version} />
            </section>
            <section className="card p-5" aria-labelledby="notes-h">
              <h2 id="notes-h" className="text-base font-semibold">
                Private notes
              </h2>
              <p className="mb-3 mt-0.5 text-xs text-ink-3">Visible to this workspace only.</p>
              <PrivateNotes passportId={passportId} initial={entry.privateNotes ?? ""} />
            </section>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Item({ label, value, mono, wide }: { label: string; value: string; mono?: boolean; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className="text-xs font-semibold text-ink-3">{label}</dt>
      <dd className={`mt-0.5 ${mono ? "mono text-ink-2" : "font-semibold"}`}>{value}</dd>
    </div>
  );
}
