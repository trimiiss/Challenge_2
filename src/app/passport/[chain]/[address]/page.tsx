import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, CheckBadge, TrustBadge } from "@/components/Badge";
import { Logo } from "@/components/Logo";
import { VerificationPanel } from "@/components/VerificationPanel";
import { EVENT_LABELS, EVIDENCE_KIND_LABELS, SOURCE_LABELS } from "@/lib/passport/schema";
import { TRUST_LABELS, type TrustStatus } from "@/lib/passport/status";
import { toRegistryError } from "@/lib/registry/errors";
import { tarIdFrom } from "@/lib/registry/types";
import { getPassportView, type PassportView } from "@/lib/services/passports";

export const dynamic = "force-dynamic";

type Params = { chain: string; address: string };

function validParams(p: Params) {
  return /^\d{1,12}$/.test(p.chain) && /^(0x)?[0-9a-fA-F]{40}$/.test(p.address);
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const p = await params;
  return { title: validParams(p) ? `Passport ${p.address.slice(0, 8)}…` : "Passport" };
}

export default async function PublicPassportPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<{ v?: string }> }) {
  const p = await params;
  if (!validParams(p)) notFound();
  const { v } = await searchParams;
  const requested = v && /^\d+$/.test(v) ? Number(v) : undefined;
  const tarId = tarIdFrom(p.chain, p.address);

  let view: PassportView;
  try {
    view = await getPassportView(tarId, requested);
  } catch (e) {
    const err = toRegistryError(e);
    return (
      <Shell>
        <div className="card p-6 text-center">
          <p className="text-lg font-semibold">{err.kind === "not_found" ? "Passport not found" : "Passport temporarily unavailable"}</p>
          <p className="mt-2 text-sm text-ink-3">
            {err.kind === "not_found"
              ? requested
                ? `The Registry has no version ${requested} of this record.`
                : "The Compellio Registry has no record with this ID."
              : "The Compellio Registry could not be reached, so this passport and its integrity cannot be shown right now. Nothing is displayed from cache."}
          </p>
          <p className="mono mt-4 text-[11px] text-ink-3">{tarId}</p>
        </div>
      </Shell>
    );
  }

  const d = view.passport;
  const base = `/passport/${p.chain}/${p.address}`;
  const historical = view.tar.version !== view.latestVersion;

  if (!d) {
    return (
      <Shell>
        <div className="card p-6">
          <p className="font-semibold">This record is not a ReLoop product passport.</p>
          <p className="mt-1 text-sm text-ink-3">It exists in the Compellio Registry, but its data does not follow the passport format, so it is not displayed as one.</p>
          <div className="mt-4">
            <VerificationPanel v={view.verification} version={view.tar.version} compact />
          </div>
        </div>
      </Shell>
    );
  }

  const evById = new Map(d.evidence.map((e) => [e.id, e]));
  const today = new Date().toISOString().slice(0, 10);
  const warrantyExpired = d.warranty.expiresOn ? d.warranty.expiresOn < today : false;
  const counts = countStatuses(view);

  return (
    <Shell demo={d.demo}>
      {historical ? (
        <div className="mb-4 rounded-xl border border-info/25 bg-info-soft p-3 text-sm text-info">
          You are viewing <strong>version {view.tar.version}</strong>, an earlier record. The current version is {view.latestVersion}.{" "}
          <Link href={base} className="font-semibold underline">
            See current
          </Link>
        </div>
      ) : null}

      {/* Hero */}
      <section className="card overflow-hidden">
        <div className="bg-linear-to-br from-brand to-brand-ink p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Digital Product Passport</p>
          <h1 className="mt-1 text-2xl font-bold leading-tight">{d.product.name}</h1>
          <p className="mt-1 text-sm text-white/80">
            {d.product.brand} · {d.product.model} · {d.product.category}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-white px-2.5 py-1 text-sm font-bold text-brand-ink">Grade {d.condition.grade}</span>
            <a href="#trust" className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/25">
              {view.verification.overall === "MATCH" ? "✓ Record intact" : view.verification.overall === "MISMATCH" ? "✕ Record altered" : "– Integrity unknown"} · v
              {view.tar.version}
            </a>
          </div>
        </div>
        <div className="space-y-4 p-5">
          <p className="text-[15px] leading-relaxed text-ink-2">{d.condition.summary}</p>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <Fact label="Warranty">
              {d.warranty.status === "active" && !warrantyExpired ? (
                <>
                  <span className="font-semibold text-ok">Active</span>
                  {d.warranty.expiresOn ? <span className="block text-xs text-ink-3">until {fmtDate(d.warranty.expiresOn)}</span> : <span className="block text-xs text-warn">end date not given</span>}
                </>
              ) : d.warranty.status === "active" && warrantyExpired ? (
                <span className="font-semibold text-warn">Expired {fmtDate(d.warranty.expiresOn!)}</span>
              ) : (
                <span className="font-semibold capitalize">{d.warranty.status === "none" ? "No warranty" : d.warranty.status}</span>
              )}
            </Fact>
            <Fact label="Battery health">{d.condition.batteryHealthPercent !== undefined ? <span className="font-semibold">{d.condition.batteryHealthPercent}%</span> : <span className="text-ink-3">Not measured</span>}</Fact>
            <Fact label="Refurbished">{d.refurbishment.date ? fmtDate(d.refurbishment.date) : <span className="text-ink-3">Not yet</span>}</Fact>
            <Fact label="Issued by">
              <span className="font-semibold">{d.issuer.name}</span>
              {d.issuer.location ? <span className="block text-xs text-ink-3">{d.issuer.location}</span> : null}
            </Fact>
          </dl>
          {d.warranty.terms ? <p className="text-xs text-ink-3">Warranty terms: {d.warranty.terms}</p> : null}
        </div>
      </section>

      {/* Evidence summary */}
      <section className="card mt-4 p-4" aria-labelledby="summary-h">
        <h2 id="summary-h" className="text-sm font-semibold">
          How well is this backed up?
        </h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(Object.entries(counts) as Array<[TrustStatus, number]>)
            .filter(([, n]) => n > 0)
            .map(([s, n]) => (
              <span key={s} className="inline-flex items-center gap-1">
                <TrustBadge status={s} />
                <span className="text-xs text-ink-3">×{n}</span>
              </span>
            ))}
        </div>
        {view.gaps.length > 0 ? (
          <ul className="mt-3 space-y-1 text-sm text-ink-2">
            {view.gaps.map((g, i) => (
              <li key={i} className="flex gap-2">
                <span className={g.severity === "warning" ? "text-warn" : "text-ink-3"} aria-hidden>
                  {g.severity === "warning" ? "!" : "·"}
                </span>
                {g.message}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ok">No missing evidence detected.</p>
        )}
      </section>

      {/* Timeline */}
      <Section id="history" title="Life story">
        <ol className="relative ml-2 border-l-2 border-line">
          {d.lifecycle.map((e) => (
            <li key={e.id} className="relative pb-5 pl-5 last:pb-0">
              <span className={`absolute -left-1.75 top-1.5 h-3 w-3 rounded-full border-2 border-paper ${dotFor(view.eventStatuses[e.id])}`} aria-hidden />
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <h3 className="font-semibold">{EVENT_LABELS[e.type]}</h3>
                <time className="text-xs text-ink-3" dateTime={e.timestamp}>
                  {fmtDate(e.timestamp.slice(0, 10))}
                </time>
              </div>
              <p className="text-xs text-ink-3">{e.actor}</p>
              {e.note ? <p className="mt-1 text-sm text-ink-2">{e.note}</p> : null}
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <TrustBadge status={view.eventStatuses[e.id]} />
                {e.evidenceIds.map((id) => (
                  <a key={id} href={`#ev-${id}`} className="text-xs text-brand hover:underline">
                    {evById.get(id)?.title ?? id}
                  </a>
                ))}
              </div>
            </li>
          ))}
        </ol>
        {d.lifecycle.length === 0 ? <p className="text-sm text-ink-3">No lifecycle events recorded.</p> : null}
      </Section>

      {/* Components */}
      <Section id="components" title="What's inside">
        <ul className="divide-y divide-line">
          {d.components.map((c) => (
            <li key={c.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {c.name}
                    {c.originality === "replaced" ? (
                      <span className="ml-2 align-middle">
                        <Badge tone="brand">replaced</Badge>
                      </span>
                    ) : c.originality === "added" ? (
                      <span className="ml-2 align-middle">
                        <Badge tone="brand">added</Badge>
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs uppercase tracking-wide text-ink-3">{c.type}</p>
                </div>
                <TrustBadge status={view.componentStatuses[c.id]} />
              </div>
              {c.detail ? <p className="mt-1 text-sm text-ink-2">{c.detail}</p> : null}
              <p className="mt-1 text-xs text-ink-3">Source: {SOURCE_LABELS[c.source]}</p>
              {c.materialsNote ? <p className="mt-1 text-xs italic text-ink-3">Materials: {c.materialsNote}</p> : null}
            </li>
          ))}
        </ul>
        {d.components.length === 0 ? <p className="text-sm text-ink-3">No components declared.</p> : null}
      </Section>

      {/* Origin */}
      <Section id="origin" title="Origin">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <Fact label="Manufacturer / brand">{d.product.brand}</Fact>
          <Fact label="Model">{d.product.model}</Fact>
          <Fact label="Year made">{d.product.manufactureYear ?? <span className="text-ink-3">Unknown</span>}</Fact>
          <Fact label="Made in">{d.product.countryOfManufacture ?? <span className="text-ink-3">Unknown</span>}</Fact>
          <Fact label="Product identifier">
            <span className="mono">{d.product.productIdentifier}</span>
          </Fact>
          <Fact label="Passport number">
            <span className="mono">{d.passportId}</span>
          </Fact>
        </dl>
        {d.product.originNote ? <p className="mt-3 text-sm text-ink-2">{d.product.originNote}</p> : null}
        <p className="mt-2 text-xs text-ink-3">Origin details are declared by the refurbisher unless evidence is linked.</p>
      </Section>

      {/* Evidence */}
      <Section id="evidence" title="Evidence">
        <ul className="space-y-3">
          {d.evidence.map((e) => {
            const st = view.evidenceStatuses[e.id];
            const canDownload = e.publicFile && e.sha256 && (st === "checksum-verified" || st === "expired");
            return (
              <li key={e.id} id={`ev-${e.id}`} className="scroll-mt-20 rounded-lg border border-line p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{e.title}</p>
                    <p className="text-xs text-ink-3">
                      {EVIDENCE_KIND_LABELS[e.kind]} · {e.issuedBy}
                      {e.issuedOn ? ` · ${fmtDate(e.issuedOn)}` : ""}
                      {e.expiresOn ? ` · valid until ${fmtDate(e.expiresOn)}` : ""}
                    </p>
                  </div>
                  <TrustBadge status={st} />
                </div>
                {e.summary ? <p className="mt-1.5 text-sm text-ink-2">{e.summary}</p> : null}
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  {e.sample ? <Badge tone="warn">sample document — fictional</Badge> : null}
                  {canDownload ? (
                    <a className="font-semibold text-brand hover:underline" href={`${base}/evidence/${e.sha256}${historical ? `?v=${view.tar.version}` : ""}`} target="_blank" rel="noreferrer">
                      Open document ↗
                    </a>
                  ) : e.sha256 && !e.publicFile ? (
                    <span className="text-ink-3">File not public — ask the refurbisher; you can check it against the hash below.</span>
                  ) : null}
                </div>
                {e.sha256 ? <p className="mono mt-1.5 text-[11px] text-ink-3">SHA-256 {e.sha256}</p> : null}
              </li>
            );
          })}
        </ul>
        {d.evidence.length === 0 ? <p className="text-sm text-ink-3">No evidence attached. Every claim on this page is declared by the refurbisher.</p> : null}
      </Section>

      {/* End of life */}
      <Section id="next" title="Repair, reuse and recycling">
        <div className="space-y-3 text-sm text-ink-2">
          {d.endOfLife.repairGuidance ? <Guidance title="Repair">{d.endOfLife.repairGuidance}</Guidance> : null}
          {d.endOfLife.takeBack ? <Guidance title="Take-back">{d.endOfLife.takeBack}</Guidance> : null}
          {d.endOfLife.recyclingGuidance ? <Guidance title="Recycling">{d.endOfLife.recyclingGuidance}</Guidance> : <p className="text-ink-3">No recycling guidance given.</p>}
          <div className="rounded-lg bg-brand-soft p-3 text-brand-ink">
            <p className="font-semibold">Next step</p>
            <p className="mt-0.5 text-sm">
              {d.lifecycle.some((e) => e.type === "recycled")
                ? "This device has been recycled. If you have it, hand it to an e-waste collection point."
                : d.warranty.status === "active" && !warrantyExpired
                  ? `Something wrong? You are covered by the warranty from ${d.warranty.provider ?? d.issuer.name}${d.warranty.expiresOn ? ` until ${fmtDate(d.warranty.expiresOn)}` : ""}. Keep this passport link as your record.`
                  : `Before buying, ask ${d.issuer.name} about anything marked “Missing” above. When the device reaches end of life, follow the recycling guidance.`}
            </p>
          </div>
        </div>
      </Section>

      {/* Trust */}
      <Section id="trust" title="Can I trust this record?">
        <VerificationPanel v={view.verification} version={view.tar.version} />
        <dl className="mt-4 grid gap-2 text-xs">
          <div>
            <dt className="font-semibold text-ink-2">Compellio TAR ID</dt>
            <dd className="mono text-ink-3">{view.tar.id}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink-2">Record type (TAR Profile in @context)</dt>
            <dd className="mono text-ink-3">{d["@context"]}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink-2">Registry version</dt>
            <dd className="text-ink-3">
              {view.tar.version} of {view.latestVersion}
            </dd>
          </div>
        </dl>
        <div className="mt-4">
          <p className="text-xs font-semibold text-ink-2">All versions</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {Array.from({ length: view.latestVersion }, (_, i) => i + 1)
              .reverse()
              .map((n) => (
                <Link
                  key={n}
                  href={n === view.latestVersion ? base : `${base}?v=${n}`}
                  aria-current={n === view.tar.version ? "page" : undefined}
                  className={`rounded-md border px-2 py-0.5 text-xs ${n === view.tar.version ? "border-brand bg-brand-soft font-semibold text-brand-ink" : "border-line-strong text-ink-2 hover:border-ink-3"}`}
                >
                  v{n}
                  {n === view.latestVersion ? " (current)" : ""}
                </Link>
              ))}
          </div>
          {d.revisionNote ? <p className="mt-2 text-xs text-ink-3">This version: “{d.revisionNote}” · {new Date(d.revisedAt).toLocaleString("en-GB", { timeZone: "UTC" })} UTC</p> : null}
        </div>
      </Section>

      <p className="mt-6 text-center text-xs text-ink-3">
        <CheckBadge result={view.verification.overall} label="Integrity" /> ·{" "}
        Labels: “{TRUST_LABELS["checksum-verified"]}” means a file or record is unchanged since registration. It is not a certification.
      </p>
    </Shell>
  );
}

function countStatuses(view: PassportView): Partial<Record<TrustStatus, number>> {
  const out: Partial<Record<TrustStatus, number>> = {};
  for (const s of [...Object.values(view.eventStatuses), ...Object.values(view.componentStatuses)]) out[s] = (out[s] ?? 0) + 1;
  return out;
}

function dotFor(s: TrustStatus | undefined) {
  switch (s) {
    case "checksum-verified":
      return "bg-ok";
    case "attached-unreviewed":
      return "bg-info";
    case "missing":
    case "expired":
      return "bg-warn";
    case "file-mismatch":
      return "bg-bad";
    default:
      return "bg-ink-3";
  }
}

function fmtDate(iso: string) {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function Shell({ children, demo = true }: { children: React.ReactNode; demo?: boolean }) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Logo subtitle="Product passport" />
          <span className="text-[11px] text-ink-3">on Compellio Registry</span>
        </div>
      </header>
      {demo ? (
        <div className="bg-warn-soft">
          <p className="mx-auto max-w-2xl px-4 py-1.5 text-center text-xs font-medium text-warn">Demo passport — fictional product and organisation</p>
        </div>
      ) : null}
      <main className="mx-auto max-w-2xl px-4 py-5">{children}</main>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="card mt-4 scroll-mt-4 p-5">
      <h2 id={`${id}-h`} className="mb-3 text-lg font-bold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-canvas p-2.5">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-3">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

function Guidance({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-semibold text-ink">{title}</p>
      <p className="mt-0.5">{children}</p>
    </div>
  );
}
