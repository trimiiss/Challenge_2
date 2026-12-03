"use client";

import { useEffect, useState } from "react";
import { compareChecksums, payloadChecksum, type CheckResult } from "@/lib/integrity";
import { CheckBadge } from "./Badge";

/**
 * Lets anyone re-run the check in their own browser: SHA-256(JCS(payload)) vs the Registry checksum.
 * Editing the text shows how a single changed character produces a MISMATCH. Nothing is sent anywhere.
 */
export function TamperTest({ canonical, registryChecksum }: { canonical: string; registryChecksum: string }) {
  const [text, setText] = useState(canonical);
  const [hash, setHash] = useState<string | null>(null);
  const [result, setResult] = useState<CheckResult>("UNAVAILABLE");
  const [parseErr, setParseErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const h = await payloadChecksum(JSON.parse(text));
        if (cancelled) return;
        setParseErr(null);
        setHash(h);
        setResult(compareChecksums(h, registryChecksum));
      } catch (e) {
        if (cancelled) return;
        setParseErr((e as Error).message);
        setHash(null);
        setResult("UNAVAILABLE");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [text, registryChecksum]);

  return (
    <details className="group rounded-lg border border-line">
      <summary className="cursor-pointer list-none px-3 py-2.5 text-sm font-semibold text-ink-2 hover:text-ink">
        <span className="mr-1 inline-block transition group-open:rotate-90" aria-hidden>
          ›
        </span>
        Check it yourself (runs in your browser)
      </summary>
      <div className="space-y-2 border-t border-line p-3">
        <p className="text-xs text-ink-3">
          This is the passport data exactly as the Registry returned it, in canonical form. Your browser hashes it with SHA-256 and compares it with the
          Registry checksum. Try changing one character.
        </p>
        <textarea
          aria-label="Canonical passport JSON"
          className="input mono h-40 text-[11px]!"
          spellCheck={false}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <CheckBadge result={result} label="Your browser" />
          {hash ? <span className="mono text-ink-3">0x{hash.slice(0, 24)}…</span> : null}
          {parseErr ? <span className="text-bad">Not valid JSON</span> : null}
          {text !== canonical ? (
            <button type="button" className="btn btn-ghost py-0.5! text-xs" onClick={() => setText(canonical)}>
              Reset
            </button>
          ) : null}
        </div>
      </div>
    </details>
  );
}
