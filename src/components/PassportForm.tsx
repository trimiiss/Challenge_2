"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import {
  CLAIM_SOURCES,
  COMPONENT_TYPES,
  DEVICE_CATEGORIES,
  EVENT_LABELS,
  EVENT_TYPES,
  EVIDENCE_KINDS,
  EVIDENCE_KIND_LABELS,
  GRADES,
  SOURCE_LABELS,
  WARRANTY_STATUSES,
  passportInputSchema,
  type Component,
  type Evidence,
  type LifecycleEvent,
  type PassportInput,
} from "@/lib/passport/schema";
import { EVIDENCE_EXPECTED } from "@/lib/passport/status";

type Mode = { kind: "create" } | { kind: "update"; passportId: string; expectedVersion: number };

const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export const EMPTY_INPUT: PassportInput = {
  demo: true,
  issuer: { name: "ReLoop Demo Refurbishers (fictional)", location: "Prishtina, Kosovo" },
  product: { name: "", brand: "", model: "", category: "laptop", productIdentifier: "" },
  condition: { grade: "B", summary: "" },
  refurbishment: {},
  warranty: { status: "none" },
  components: [],
  lifecycle: [],
  evidence: [],
  endOfLife: {
    recyclingGuidance:
      "Do not put in household waste. Hand the device to an e-waste (WEEE) collection point. Lithium batteries go to a battery collection bin.",
  },
};

interface ApiErr {
  error?: { kind: string; message: string; issues?: Array<{ path: string; message: string }> };
}

export function PassportForm({ mode, initial }: { mode: Mode; initial: PassportInput }) {
  const router = useRouter();
  const [v, setV] = useState<PassportInput>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<Array<{ path: string; message: string }>>([]);
  const idemKey = useRef<string>(crypto.randomUUID());

  const issueFor = (path: string) => issues.find((i) => i.path === path)?.message;

  function set<K extends keyof PassportInput>(key: K, value: PassportInput[K]) {
    setV((p) => ({ ...p, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setIssues([]);
    const parsed = passportInputSchema.safeParse(clean(v));
    if (!parsed.success) {
      setIssues(parsed.error.issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message })));
      setError("Please fix the highlighted fields.");
      return;
    }
    setBusy(true);
    try {
      const res =
        mode.kind === "create"
          ? await fetch("/api/passports", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ input: parsed.data, idempotencyKey: idemKey.current }),
            })
          : await fetch(`/api/passports/${encodeURIComponent(mode.passportId)}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ input: parsed.data, expectedVersion: mode.expectedVersion, idempotencyKey: idemKey.current }),
            });
      const json = (await res.json().catch(() => ({}))) as ApiErr & { passportId?: string };
      if (!res.ok || !json.passportId) {
        setError(json.error?.message ?? `Request failed (HTTP ${res.status}). Nothing was registered.`);
        setIssues(json.error?.issues ?? []);
        if (res.status !== 400 && res.status !== 409) idemKey.current = crypto.randomUUID();
        return;
      }
      router.push(`/workspace/${json.passportId}?registered=1`);
      router.refresh();
    } catch {
      setError("Could not reach the ReLoop server. Nothing was registered.");
    } finally {
      setBusy(false);
    }
  }

  const evidenceOptions = v.evidence.map((ev) => ({ id: ev.id, label: ev.title || ev.id }));

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Section title="Product identity" description="Use fictional or clearly marked demo identifiers. Do not enter real serial numbers or personal data.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" error={issueFor("product.name")}>
            <input className="input" value={v.product.name} onChange={(e) => set("product", { ...v.product, name: e.target.value })} placeholder="e.g. Norda Book 14 G3 (refurbished)" aria-invalid={!!issueFor("product.name")} />
          </Field>
          <Field label="Brand / manufacturer" error={issueFor("product.brand")}>
            <input className="input" value={v.product.brand} onChange={(e) => set("product", { ...v.product, brand: e.target.value })} aria-invalid={!!issueFor("product.brand")} />
          </Field>
          <Field label="Model" error={issueFor("product.model")}>
            <input className="input" value={v.product.model} onChange={(e) => set("product", { ...v.product, model: e.target.value })} aria-invalid={!!issueFor("product.model")} />
          </Field>
          <Field label="Device category">
            <select className="input" value={v.product.category} onChange={(e) => set("product", { ...v.product, category: e.target.value as PassportInput["product"]["category"] })}>
              {DEVICE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Demo product identifier" hint="Unique within your shop, e.g. NB14-DEMO-0004" error={issueFor("product.productIdentifier")}>
            <input className="input mono" value={v.product.productIdentifier} onChange={(e) => set("product", { ...v.product, productIdentifier: e.target.value })} aria-invalid={!!issueFor("product.productIdentifier")} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Year of manufacture" hint="If known" error={issueFor("product.manufactureYear")}>
              <input
                className="input"
                inputMode="numeric"
                value={v.product.manufactureYear ?? ""}
                onChange={(e) => set("product", { ...v.product, manufactureYear: e.target.value ? Number(e.target.value) : undefined })}
              />
            </Field>
            <Field label="Country of manufacture" hint="If known">
              <input className="input" value={v.product.countryOfManufacture ?? ""} onChange={(e) => set("product", { ...v.product, countryOfManufacture: e.target.value || undefined })} />
            </Field>
          </div>
          <Field label="Origin notes" hint="Public. How you obtained the device (no personal data)." className="sm:col-span-2">
            <input className="input" value={v.product.originNote ?? ""} onChange={(e) => set("product", { ...v.product, originNote: e.target.value || undefined })} />
          </Field>
        </div>
      </Section>

      <Section title="Condition, refurbishment and warranty">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Grade">
            <select className="input" value={v.condition.grade} onChange={(e) => set("condition", { ...v.condition, grade: e.target.value as PassportInput["condition"]["grade"] })}>
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Battery health (%)" hint="Leave empty if not measured" error={issueFor("condition.batteryHealthPercent")}>
            <input
              className="input"
              inputMode="numeric"
              value={v.condition.batteryHealthPercent ?? ""}
              onChange={(e) => set("condition", { ...v.condition, batteryHealthPercent: e.target.value ? Number(e.target.value) : undefined })}
            />
          </Field>
          <Field label="Refurbishment date">
            <input type="date" className="input" value={v.refurbishment.date ?? ""} onChange={(e) => set("refurbishment", { ...v.refurbishment, date: e.target.value || undefined })} />
          </Field>
          <Field label="Condition summary" className="sm:col-span-3" error={issueFor("condition.summary")}>
            <textarea className="input min-h-[72px]" value={v.condition.summary} onChange={(e) => set("condition", { ...v.condition, summary: e.target.value })} aria-invalid={!!issueFor("condition.summary")} />
          </Field>
          <Field label="Warranty status">
            <select className="input" value={v.warranty.status} onChange={(e) => set("warranty", { ...v.warranty, status: e.target.value as PassportInput["warranty"]["status"] })}>
              {WARRANTY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Warranty provider">
            <input className="input" value={v.warranty.provider ?? ""} onChange={(e) => set("warranty", { ...v.warranty, provider: e.target.value || undefined })} />
          </Field>
          <Field label="Warranty ends on">
            <input type="date" className="input" value={v.warranty.expiresOn ?? ""} onChange={(e) => set("warranty", { ...v.warranty, expiresOn: e.target.value || undefined })} />
          </Field>
          <Field label="Warranty terms" className="sm:col-span-3">
            <input className="input" value={v.warranty.terms ?? ""} onChange={(e) => set("warranty", { ...v.warranty, terms: e.target.value || undefined })} />
          </Field>
        </div>
      </Section>

      <EvidenceEditor items={v.evidence} onChange={(evidence) => set("evidence", evidence)} />

      <ComponentsEditor items={v.components} evidenceOptions={evidenceOptions} onChange={(components) => set("components", components)} />

      <LifecycleEditor items={v.lifecycle} evidenceOptions={evidenceOptions} onChange={(lifecycle) => set("lifecycle", lifecycle)} issueFor={issueFor} />

      <Section title="Repair, reuse and recycling guidance">
        <div className="grid gap-4">
          <Field label="Repair guidance">
            <textarea className="input min-h-[60px]" value={v.endOfLife.repairGuidance ?? ""} onChange={(e) => set("endOfLife", { ...v.endOfLife, repairGuidance: e.target.value || undefined })} />
          </Field>
          <Field label="Recycling guidance">
            <textarea className="input min-h-[60px]" value={v.endOfLife.recyclingGuidance ?? ""} onChange={(e) => set("endOfLife", { ...v.endOfLife, recyclingGuidance: e.target.value || undefined })} />
          </Field>
          <Field label="Take-back offer">
            <input className="input" value={v.endOfLife.takeBack ?? ""} onChange={(e) => set("endOfLife", { ...v.endOfLife, takeBack: e.target.value || undefined })} />
          </Field>
        </div>
      </Section>

      <Section title="Publish">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="What changed (public revision note)" hint="Shown in the version history.">
            <input className="input" value={v.revisionNote ?? ""} onChange={(e) => set("revisionNote", e.target.value || undefined)} placeholder={mode.kind === "create" ? "Initial passport" : "e.g. Battery replaced"} />
          </Field>
          <Field label="Private notes (never registered)" hint="Kept in this workspace only. Not sent to the Registry, not shown publicly.">
            <input className="input" value={v.privateNotes ?? ""} onChange={(e) => set("privateNotes", e.target.value || undefined)} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-ink-2 sm:col-span-2">
            <input type="checkbox" checked={v.demo} onChange={(e) => set("demo", e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
            Mark as demo data (shown as a banner on the public page)
          </label>
        </div>
      </Section>

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
        {error ? (
          <div role="alert" className="mb-3 rounded-lg border border-bad/20 bg-bad-soft p-3 text-sm text-bad">
            <p className="font-semibold">{error}</p>
            {issues.length > 0 ? (
              <ul className="mt-1 list-disc pl-5 text-xs">
                {issues.slice(0, 8).map((i, n) => (
                  <li key={n}>
                    {i.path ? <code className="mono">{i.path}</code> : null} {i.message}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-ink-3" aria-live="polite">
            {busy
              ? mode.kind === "create"
                ? "Registering with the Compellio Registry… it deploys a smart contract for this passport, usually a few seconds. Writes are queued one at a time."
                : "Sending a new version to the Registry… writes are queued one at a time."
              : mode.kind === "create"
                ? "Registering creates a TAR (version 1) in the Compellio Registry."
                : `Saving creates version ${mode.expectedVersion + 1}. Version ${mode.expectedVersion} stays readable.`}
          </p>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? <Spinner /> : null}
            {busy ? "Registering…" : mode.kind === "create" ? "Register passport" : `Save as version ${mode.expectedVersion + 1}`}
          </button>
        </div>
      </div>
    </form>
  );
}

// ------------------------------------------------------------------ editors

function EvidenceEditor({ items, onChange }: { items: Evidence[]; onChange: (v: Evidence[]) => void }) {
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const update = (i: number, patch: Partial<Evidence>) => onChange(items.map((it, n) => (n === i ? { ...it, ...patch } : it)));

  async function upload(i: number, file: File) {
    setUploadErr(null);
    setUploading(items[i].id);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/evidence", { method: "POST", body: fd });
      const json = (await res.json()) as { sha256?: string; mediaType?: string } & ApiErr;
      if (!res.ok || !json.sha256) throw new Error(json.error?.message ?? "Upload failed");
      update(i, { sha256: json.sha256, mediaType: json.mediaType, sample: false });
    } catch (e) {
      setUploadErr((e as Error).message);
    } finally {
      setUploading(null);
    }
  }

  return (
    <Section
      title="Evidence"
      description="Attach reports, repair records, warranty documents or supplier declarations. Each file is identified by its SHA-256 hash in the passport. Attaching a document does not make it independently verified."
      action={
        <button
          type="button"
          className="btn btn-secondary py-1.5! text-xs"
          onClick={() => onChange([...items, { id: newId("e"), title: "", kind: "inspection-report", issuedBy: "", publicFile: false, sample: false }])}
        >
          + Add evidence
        </button>
      }
    >
      {items.length === 0 ? <Empty>No evidence yet.</Empty> : null}
      <ul className="space-y-3">
        {items.map((ev, i) => (
          <li key={ev.id} className="rounded-lg border border-line p-3">
            <div className="grid gap-3 sm:grid-cols-6">
              <Field label="Title" className="sm:col-span-3">
                <input className="input" value={ev.title} onChange={(e) => update(i, { title: e.target.value })} />
              </Field>
              <Field label="Kind" className="sm:col-span-3">
                <select className="input" value={ev.kind} onChange={(e) => update(i, { kind: e.target.value as Evidence["kind"] })}>
                  {EVIDENCE_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {EVIDENCE_KIND_LABELS[k]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Issued by" className="sm:col-span-2">
                <input className="input" value={ev.issuedBy} onChange={(e) => update(i, { issuedBy: e.target.value })} />
              </Field>
              <Field label="Issued on" className="sm:col-span-2">
                <input type="date" className="input" value={ev.issuedOn ?? ""} onChange={(e) => update(i, { issuedOn: e.target.value || undefined })} />
              </Field>
              <Field label="Valid until" hint="Optional" className="sm:col-span-2">
                <input type="date" className="input" value={ev.expiresOn ?? ""} onChange={(e) => update(i, { expiresOn: e.target.value || undefined })} />
              </Field>
              <Field label="Public summary" className="sm:col-span-6">
                <input className="input" value={ev.summary ?? ""} onChange={(e) => update(i, { summary: e.target.value || undefined })} />
              </Field>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <label className="btn btn-secondary py-1.5! text-xs">
                {uploading === ev.id ? "Uploading…" : ev.sha256 ? "Replace file" : "Attach file"}
                <input
                  type="file"
                  className="sr-only"
                  accept="application/pdf,image/png,image/jpeg,text/plain"
                  onChange={(e) => e.target.files?.[0] && upload(i, e.target.files[0])}
                />
              </label>
              {ev.sha256 ? (
                <span className="mono text-xs text-ink-3" title={ev.sha256}>
                  SHA-256 {ev.sha256.slice(0, 16)}…
                </span>
              ) : (
                <span className="text-xs text-ink-3">No file: shown as “Declared by operator”.</span>
              )}
              <label className="flex items-center gap-1.5 text-xs text-ink-2">
                <input type="checkbox" checked={ev.publicFile} onChange={(e) => update(i, { publicFile: e.target.checked })} className="accent-[var(--color-brand)]" />
                Buyers may download the file
              </label>
              <label className="flex items-center gap-1.5 text-xs text-ink-2">
                <input type="checkbox" checked={ev.sample} onChange={(e) => update(i, { sample: e.target.checked })} className="accent-[var(--color-brand)]" />
                Sample / fictional document
              </label>
              <button type="button" className="btn btn-ghost ml-auto py-1! text-xs text-bad" onClick={() => onChange(items.filter((_, n) => n !== i))}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      {uploadErr ? <p className="mt-2 text-xs text-bad">{uploadErr}</p> : null}
    </Section>
  );
}

function ComponentsEditor({ items, evidenceOptions, onChange }: { items: Component[]; evidenceOptions: Array<{ id: string; label: string }>; onChange: (v: Component[]) => void }) {
  const update = (i: number, patch: Partial<Component>) => onChange(items.map((it, n) => (n === i ? { ...it, ...patch } : it)));
  return (
    <Section
      title="Components and materials"
      description="Declared components. Give the source of each claim. Material notes are illustrative unless backed by evidence; do not invent percentages."
      action={
        <button
          type="button"
          className="btn btn-secondary py-1.5! text-xs"
          onClick={() => onChange([...items, { id: newId("c"), type: "battery", name: "", source: "declared-by-operator", originality: "original", evidenceIds: [] }])}
        >
          + Add component
        </button>
      }
    >
      {items.length === 0 ? <Empty>No components declared.</Empty> : null}
      <ul className="space-y-3">
        {items.map((c, i) => (
          <li key={c.id} className="grid gap-3 rounded-lg border border-line p-3 sm:grid-cols-12">
            <Field label="Type" className="sm:col-span-2">
              <select className="input" value={c.type} onChange={(e) => update(i, { type: e.target.value as Component["type"] })}>
                {COMPONENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Name" className="sm:col-span-4">
              <input className="input" value={c.name} onChange={(e) => update(i, { name: e.target.value })} />
            </Field>
            <Field label="Source of claim" className="sm:col-span-3">
              <select className="input" value={c.source} onChange={(e) => update(i, { source: e.target.value as Component["source"] })}>
                {CLAIM_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {SOURCE_LABELS[s]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status" className="sm:col-span-3">
              <select className="input" value={c.originality} onChange={(e) => update(i, { originality: e.target.value as Component["originality"] })}>
                <option value="original">Original</option>
                <option value="replaced">Replaced</option>
                <option value="added">Added</option>
                <option value="unknown">Unknown</option>
              </select>
            </Field>
            <Field label="Detail" className="sm:col-span-6">
              <input className="input" value={c.detail ?? ""} onChange={(e) => update(i, { detail: e.target.value || undefined })} />
            </Field>
            <Field label="Material note (illustrative)" className="sm:col-span-6">
              <input className="input" value={c.materialsNote ?? ""} onChange={(e) => update(i, { materialsNote: e.target.value || undefined })} />
            </Field>
            <div className="flex flex-wrap items-end gap-2 sm:col-span-12">
              <EvidencePicker options={evidenceOptions} value={c.evidenceIds} onChange={(evidenceIds) => update(i, { evidenceIds })} />
              <button type="button" className="btn btn-ghost ml-auto py-1! text-xs text-bad" onClick={() => onChange(items.filter((_, n) => n !== i))}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function LifecycleEditor({
  items,
  evidenceOptions,
  onChange,
  issueFor,
}: {
  items: LifecycleEvent[];
  evidenceOptions: Array<{ id: string; label: string }>;
  onChange: (v: LifecycleEvent[]) => void;
  issueFor: (p: string) => string | undefined;
}) {
  const update = (i: number, patch: Partial<LifecycleEvent>) => onChange(items.map((it, n) => (n === i ? { ...it, ...patch } : it)));
  const sorted = useMemo(() => items.map((e, i) => ({ e, i })), [items]);
  return (
    <Section
      title="Lifecycle events"
      description="Received, inspected, repaired, parts replaced, quality checked, resold, recycled. Inspections, repairs and replacements without evidence are flagged as “Missing” to buyers."
      action={
        <button
          type="button"
          className="btn btn-secondary py-1.5! text-xs"
          onClick={() =>
            onChange([
              ...items,
              { id: newId("ev"), type: "inspected", timestamp: new Date().toISOString(), actor: "ReLoop Demo Refurbishers", note: "", evidenceIds: [] },
            ])
          }
        >
          + Add event
        </button>
      }
    >
      {items.length === 0 ? <Empty>No lifecycle events yet.</Empty> : null}
      <ul className="space-y-3">
        {sorted.map(({ e, i }) => (
          <li key={e.id} className="grid gap-3 rounded-lg border border-line p-3 sm:grid-cols-12">
            <Field label="Event" className="sm:col-span-3">
              <select className="input" value={e.type} onChange={(ev) => update(i, { type: ev.target.value as LifecycleEvent["type"] })}>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {EVENT_LABELS[t]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Date and time" className="sm:col-span-3" error={issueFor(`lifecycle.${i}.timestamp`)}>
              <input
                type="datetime-local"
                className="input"
                value={toLocalInput(e.timestamp)}
                onChange={(ev) => ev.target.value && update(i, { timestamp: new Date(ev.target.value).toISOString() })}
              />
            </Field>
            <Field label="Actor / organisation" className="sm:col-span-6">
              <input className="input" value={e.actor} onChange={(ev) => update(i, { actor: ev.target.value })} />
            </Field>
            <Field label="Note (public)" className="sm:col-span-12">
              <input className="input" value={e.note} onChange={(ev) => update(i, { note: ev.target.value })} />
            </Field>
            <div className="flex flex-wrap items-end gap-2 sm:col-span-12">
              <EvidencePicker options={evidenceOptions} value={e.evidenceIds} onChange={(evidenceIds) => update(i, { evidenceIds })} />
              {EVIDENCE_EXPECTED.has(e.type) && e.evidenceIds.length === 0 ? (
                <span className="rounded-full bg-warn-soft px-2 py-0.5 text-xs font-semibold text-warn">Evidence expected</span>
              ) : null}
              <button type="button" className="btn btn-ghost ml-auto py-1! text-xs text-bad" onClick={() => onChange(items.filter((_, n) => n !== i))}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function EvidencePicker({ options, value, onChange }: { options: Array<{ id: string; label: string }>; value: string[]; onChange: (v: string[]) => void }) {
  if (options.length === 0) return <span className="text-xs text-ink-3">Add evidence above to link it here.</span>;
  return (
    <fieldset className="flex flex-wrap items-center gap-1.5">
      <legend className="sr-only">Linked evidence</legend>
      <span className="mr-1 text-xs font-semibold text-ink-2">Evidence:</span>
      {options.map((o) => {
        const on = value.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id])}
            className={`rounded-full border px-2 py-0.5 text-xs ${on ? "border-brand bg-brand-soft text-brand-ink" : "border-line-strong text-ink-3 hover:text-ink"}`}
          >
            {on ? "✓ " : ""}
            {o.label}
          </button>
        );
      })}
    </fieldset>
  );
}

// ------------------------------------------------------------------ helpers

function Section({ title, description, action, children }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          {description ? <p className="mt-0.5 text-sm text-ink-3">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({ label, hint, error, className = "", children }: { label: string; hint?: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-bad">{error}</span> : hint ? <span className="field-hint block">{hint}</span> : null}
    </label>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-line-strong p-4 text-center text-sm text-ink-3">{children}</p>;
}

function Spinner() {
  return <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />;
}

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Drops empty strings / undefined so optional fields validate. */
function clean<T>(v: T): T {
  if (Array.isArray(v)) return v.map(clean) as T;
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) {
      if (val === undefined || val === "" || (typeof val === "number" && Number.isNaN(val))) continue;
      out[k] = clean(val);
    }
    return out as T;
  }
  return v;
}
