export function Logo({ subtitle }: { subtitle?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden className="shrink-0">
        <rect width="28" height="28" rx="7" fill="var(--color-brand)" />
        <path d="M8 15.5a6 6 0 0 1 10.3-4.2M20 12.5a6 6 0 0 1-10.3 4.2" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M18.6 8.4v3.1h-3.1M9.4 19.6v-3.1h3.1" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold tracking-tight text-ink">ReLoop Passport</span>
        {subtitle ? <span className="block text-[11px] font-medium text-ink-3">{subtitle}</span> : null}
      </span>
    </span>
  );
}
