"use client";

import { useCallback, useEffect, useState } from "react";

interface Health {
  registry: { reachable: boolean; swagger: boolean; latencyMs?: number; message: string; baseUrl: string };
  chain: { ok: boolean; chainId?: number; blockNumber?: number; message: string };
  pendingWrites: number;
  checkedAt: string;
}

/** "Check Registry connection" — real call to the Registry's Swagger document and the chain RPC. */
export function RegistryStatus({ compact = false }: { compact?: boolean }) {
  const [health, setHealth] = useState<Health | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (!res.ok) throw new Error(`Health endpoint returned HTTP ${res.status}`);
      setHealth((await res.json()) as Health);
    } catch (e) {
      setError((e as Error).message);
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial check on mount
    void check();
  }, [check]);

  const up = health?.registry.reachable && health.registry.swagger;
  const dot = loading ? "bg-ink-3 animate-pulse" : up ? "bg-ok" : "bg-bad";
  const label = loading ? "Checking Registry…" : up ? "Registry connected" : "Registry offline";

  if (compact) {
    return (
      <button type="button" onClick={check} className="btn btn-ghost px-2.5! text-xs" aria-live="polite" title={health?.registry.message ?? error ?? ""}>
        <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden />
        {label}
        {health && health.pendingWrites > 0 ? <span className="text-ink-3">· {health.pendingWrites} write(s) queued</span> : null}
      </button>
    );
  }

  return (
    <section className="card p-4" aria-labelledby="registry-status-h">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="registry-status-h" className="text-sm font-semibold text-ink">
            Compellio Registry connection
          </h2>
          <p className="mt-0.5 text-xs text-ink-3 mono">{health?.registry.baseUrl ?? "—"}</p>
        </div>
        <button type="button" onClick={check} disabled={loading} className="btn btn-secondary py-1.5! text-xs">
          {loading ? "Checking…" : "Check connection"}
        </button>
      </div>
      <dl className="mt-3 grid gap-2 text-sm" aria-live="polite">
        <div className="flex items-start gap-2">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot}`} aria-hidden />
          <div>
            <dt className="sr-only">Registry</dt>
            <dd className="text-ink-2">
              {error ? error : health ? health.registry.message : "Checking…"}
              {health?.registry.latencyMs !== undefined ? <span className="text-ink-3"> ({health.registry.latencyMs} ms)</span> : null}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${loading ? "bg-ink-3" : health?.chain.ok ? "bg-ok" : "bg-warn"}`} aria-hidden />
          <div>
            <dt className="sr-only">Chain</dt>
            <dd className="text-ink-2">{health ? health.chain.message : "—"}</dd>
          </div>
        </div>
      </dl>
      {!loading && health && !up ? (
        <p className="mt-3 rounded-lg bg-warn-soft p-3 text-xs text-warn">
          Start the local Registry with <code className="mono">npm run registry:up</code> (Docker Desktop must be running). The first start can take a minute.
          Nothing will be shown as registered until the Registry confirms it.
        </p>
      ) : null}
    </section>
  );
}
