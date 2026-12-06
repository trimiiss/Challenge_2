import type { Verification } from "@/lib/services/verification";
import { CheckBadge } from "./Badge";
import { TamperTest } from "./TamperTest";

const HEADLINE = {
  MATCH: { title: "Record intact", tone: "border-ok/25 bg-ok-soft text-ok", icon: "✓" },
  MISMATCH: { title: "Record does NOT match its checksum", tone: "border-bad/25 bg-bad-soft text-bad", icon: "✕" },
  UNAVAILABLE: { title: "Integrity could not be checked", tone: "border-line-strong bg-neutral-soft text-ink-2", icon: "–" },
} as const;

export function VerificationPanel({ v, version, compact = false }: { v: Verification; version: number; compact?: boolean }) {
  const h = HEADLINE[v.overall];
  return (
    <div className="space-y-3">
      <div className={`flex items-start gap-3 rounded-xl border p-3 ${h.tone}`} role="status">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/70 text-sm font-bold" aria-hidden>
          {h.icon}
        </span>
        <div>
          <p className="font-semibold">
            {h.title} <span className="font-normal opacity-80">· version {version}</span>
          </p>
          <p className="mt-0.5 text-xs opacity-90">
            {v.overall === "MATCH"
              ? "SHA-256 of the canonical data equals the checksum recorded for this version" +
                (v.chain === "MATCH" ? ", in the Registry and in the passport's smart contract on-chain." : " in the Registry.")
              : v.overall === "MISMATCH"
                ? "The data does not hash to the recorded checksum. It may have been changed after registration. Do not rely on it."
                : "The checksum could not be compared. This is not a pass."}
          </p>
        </div>
      </div>

      <dl className="grid gap-2 text-xs">
        <Row label="Computed SHA-256(JCS(data))" value={v.computed} />
        <Row label="Registry checksum" value={v.registryChecksum} badge={<CheckBadge result={v.registry} />} />
        <Row label="On-chain checksum (smart contract)" value={v.chainChecksum ?? "—"} badge={<CheckBadge result={v.chain} />} note={v.chainNote} />
      </dl>

      {!compact ? <TamperTest canonical={v.canonical} registryChecksum={v.registryChecksum} tarId={v.tarId} version={v.version} rpcUrl={v.publicChainRpcUrl} /> : null}

      <p className="rounded-lg bg-canvas p-3 text-xs leading-relaxed text-ink-3">
        <strong className="text-ink-2">What this proves, and what it does not.</strong> A matching checksum shows this passport&apos;s data has not been
        changed since the refurbisher registered it, and the version history cannot be rewritten silently. It does <em>not</em> prove that what the
        refurbisher wrote is true. For that, look at the evidence and who issued it.
      </p>
    </div>
  );
}

function Row({ label, value, badge, note }: { label: string; value: string; badge?: React.ReactNode; note?: string }) {
  return (
    <div className="rounded-lg border border-line p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <dt className="font-semibold text-ink-2">{label}</dt>
        {badge}
      </div>
      <dd className="mono mt-1 text-[11px] text-ink-3">{value}</dd>
      {note ? <dd className="mt-1 text-[11px] text-ink-3">{note}</dd> : null}
    </div>
  );
}
