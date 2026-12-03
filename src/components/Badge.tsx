import type { CheckResult } from "@/lib/integrity";
import { TRUST_EXPLANATIONS, TRUST_LABELS, type TrustStatus } from "@/lib/passport/status";

type Tone = "ok" | "warn" | "bad" | "info" | "neutral" | "brand";

const TONES: Record<Tone, string> = {
  ok: "bg-ok-soft text-ok border-ok/20",
  warn: "bg-warn-soft text-warn border-warn/25",
  bad: "bg-bad-soft text-bad border-bad/20",
  info: "bg-info-soft text-info border-info/20",
  neutral: "bg-neutral-soft text-ink-2 border-line-strong",
  brand: "bg-brand-soft text-brand-ink border-brand/20",
};

export function Badge({ tone, children, title }: { tone: Tone; children: React.ReactNode; title?: string }) {
  return (
    <span title={title} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}>
      {children}
    </span>
  );
}

const TRUST_TONE: Record<TrustStatus, Tone> = {
  "checksum-verified": "ok",
  "attached-unreviewed": "info",
  declared: "neutral",
  missing: "warn",
  expired: "warn",
  "file-mismatch": "bad",
};

const TRUST_ICON: Record<TrustStatus, string> = {
  "checksum-verified": "✓",
  "attached-unreviewed": "◐",
  declared: "○",
  missing: "!",
  expired: "⌛",
  "file-mismatch": "✕",
};

export function TrustBadge({ status }: { status: TrustStatus }) {
  return (
    <Badge tone={TRUST_TONE[status]} title={TRUST_EXPLANATIONS[status]}>
      <span aria-hidden>{TRUST_ICON[status]}</span>
      {TRUST_LABELS[status]}
    </Badge>
  );
}

export function CheckBadge({ result, label }: { result: CheckResult; label?: string }) {
  const tone: Tone = result === "MATCH" ? "ok" : result === "MISMATCH" ? "bad" : "neutral";
  const icon = result === "MATCH" ? "✓" : result === "MISMATCH" ? "✕" : "–";
  return (
    <Badge tone={tone}>
      <span aria-hidden>{icon}</span>
      {label ? `${label}: ` : ""}
      {result}
    </Badge>
  );
}
