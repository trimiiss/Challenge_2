"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SeedButton({ hasSeeded }: { hasSeeded: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirming, setConfirming] = useState(false);

  async function run(replace: boolean) {
    setBusy(true);
    setMsg(null);
    setConfirming(false);
    try {
      const res = await fetch("/api/demo/seed", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ replace }) });
      const json = (await res.json()) as { message?: string; error?: { message: string } };
      setMsg({ ok: res.ok, text: res.ok ? (json.message ?? "Done") : (json.error?.message ?? `Failed (HTTP ${res.status})`) });
      if (res.ok) router.refresh();
    } catch {
      setMsg({ ok: false, text: "Could not reach the ReLoop server." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      {!hasSeeded ? (
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => run(false)}>
          {busy ? "Registering 3 demo passports (5 sequential writes)…" : "Load demo passports"}
        </button>
      ) : confirming ? (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-paper p-2 text-xs text-ink-2">
          <span className="max-w-sm">
            Registers a fresh set of 3 demo passports and hides the old demo entries from this list. The old TARs stay in the Registry (TARs cannot be
            deleted). Passports you created yourself are not touched.
          </span>
          <button type="button" className="btn btn-primary py-1! text-xs" onClick={() => run(true)}>
            Reseed
          </button>
          <button type="button" className="btn btn-ghost py-1! text-xs" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-ghost text-xs" disabled={busy} onClick={() => setConfirming(true)}>
          {busy ? "Reseeding…" : "Reseed demo data"}
        </button>
      )}
      {msg ? (
        <p role="status" className={`text-xs ${msg.ok ? "text-ok" : "text-bad"}`}>
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}
