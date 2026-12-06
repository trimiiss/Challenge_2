"use client";

import { useEffect, useState } from "react";
import { readOnChainChecksum } from "@/lib/chain";
import { compareChecksums, payloadChecksum, type CheckResult } from "@/lib/integrity";
import { CheckBadge } from "./Badge";

type ChainState = { status: "loading" } | { status: "ok"; checksum: string; note: string } | { status: "unavailable"; note: string };
type ChainReadResult = { key: string; state: ChainState };

/**
 * Lets anyone re-run the check in their own browser, without trusting this server:
 *   1. the browser hashes the data with SHA-256(JCS(data));
 *   2. the browser reads getChecksum(version − 1) from the passport's smart contract itself,
 *      over a public JSON-RPC (PUBLIC_CHAIN_RPC_URL), not through this server;
 *   3. it compares the two. It also compares with the Registry checksum the server reported.
 * If this server served altered data, step 3 shows MISMATCH, because the server cannot change
 * what the contract returns. Editing the text shows how one changed character breaks the match.
 */
export function TamperTest({
  canonical,
  registryChecksum,
  tarId,
  version,
  rpcUrl,
}: {
  canonical: string;
  registryChecksum: string;
  tarId: string;
  version: number;
  rpcUrl: string;
}) {
  const [text, setText] = useState(canonical);
  const [hash, setHash] = useState<string | null>(null);
  const [registryResult, setRegistryResult] = useState<CheckResult>("UNAVAILABLE");
  const [parseErr, setParseErr] = useState<string | null>(null);
  const [chainRead, setChainRead] = useState<ChainReadResult | null>(null);
  const chainKey = `${rpcUrl}|${tarId}|${version}`;
  // A result read for another version/RPC counts as still loading.
  const chain: ChainState = chainRead && chainRead.key === chainKey ? chainRead.state : { status: "loading" };

  // Read the on-chain checksum directly from the browser, once per version.
  useEffect(() => {
    let cancelled = false;
    const key = `${rpcUrl}|${tarId}|${version}`;
    readOnChainChecksum(rpcUrl, tarId, version).then((r) => {
      if (cancelled) return;
      setChainRead({
        key,
        state: r.ok
          ? { status: "ok", checksum: r.checksum, note: `Your browser read contract ${r.address} on chain ${r.chainId} via ${rpcHost(rpcUrl)}.` }
          : { status: "unavailable", note: `${r.reason} (RPC: ${rpcHost(rpcUrl) || "none configured"})` },
      });
    });
    return () => {
      cancelled = true;
    };
  }, [rpcUrl, tarId, version]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const h = await payloadChecksum(JSON.parse(text));
        if (cancelled) return;
        setParseErr(null);
        setHash(h);
        setRegistryResult(compareChecksums(h, registryChecksum));
      } catch (e) {
        if (cancelled) return;
        setParseErr((e as Error).message);
        setHash(null);
        setRegistryResult("UNAVAILABLE");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [text, registryChecksum]);

  const chainResult: CheckResult = chain.status === "ok" ? compareChecksums(hash, chain.checksum) : "UNAVAILABLE";

  return (
    <details className="group rounded-lg border border-line" open>
      <summary className="cursor-pointer list-none px-3 py-2.5 text-sm font-semibold text-ink-2 hover:text-ink">
        <span className="mr-1 inline-block transition group-open:rotate-90" aria-hidden>
          ›
        </span>
        Check it yourself (runs in your browser, reads the blockchain directly)
      </summary>
      <div className="space-y-2 border-t border-line p-3">
        <p className="text-xs text-ink-3">
          Your browser hashes the passport data below with SHA-256 and compares it with the checksum stored in the passport&apos;s smart contract,
          which it reads from the blockchain itself. This check does not trust this website. Try changing one character.
        </p>
        <textarea
          aria-label="Canonical passport JSON"
          className="input mono h-40 text-[11px]!"
          spellCheck={false}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <CheckBadge result={chain.status === "loading" ? "UNAVAILABLE" : chainResult} label="vs smart contract (read by your browser)" />
          <CheckBadge result={registryResult} label="vs Registry checksum" />
          {hash ? <span className="mono text-ink-3">0x{hash.slice(0, 24)}…</span> : null}
          {parseErr ? <span className="text-bad">Not valid JSON</span> : null}
          {text !== canonical ? (
            <button type="button" className="btn btn-ghost py-0.5! text-xs" onClick={() => setText(canonical)}>
              Reset
            </button>
          ) : null}
        </div>
        <p className="text-[11px] text-ink-3">
          {chain.status === "loading" ? "Reading the smart contract from your browser…" : chain.note}
          {chain.status === "ok" ? <span className="mono block">on-chain: {chain.checksum}</span> : null}
        </p>
      </div>
    </details>
  );
}

function rpcHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}
