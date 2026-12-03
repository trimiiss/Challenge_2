"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

/** QR code for the public passport URL, with copy, download and print. */
export function QrPanel({ url, label, isLocalhost }: { url: string; label: string; isLocalhost: boolean }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    QRCode.toDataURL(url, { errorCorrectionLevel: "M", margin: 2, width: 560, color: { dark: "#0f1a17", light: "#ffffff" } })
      .then(setDataUrl)
      .catch((e: Error) => setErr(e.message));
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErr("Copy failed; select the link and copy it manually.");
    }
  }

  function printLabel() {
    if (!dataUrl) return;
    // Not "noopener": with it, window.open returns null and we could not write the label.
    const w = window.open("", "_blank", "width=420,height=560");
    if (!w) {
      setErr("Pop-up blocked. Allow pop-ups for this page, or use Download PNG.");
      return;
    }
    w.opener = null;
    const doc = w.document;
    doc.title = `QR label ${label}`;
    const style = doc.createElement("style");
    style.textContent =
      "body{font-family:system-ui,sans-serif;text-align:center;padding:24px}img{width:240px;height:240px}p{margin:6px 0;font-size:12px;color:#333}strong{font-size:14px}";
    doc.head.appendChild(style);
    const img = doc.createElement("img");
    img.src = dataUrl;
    img.alt = "QR code";
    const strong = doc.createElement("strong");
    strong.textContent = label;
    const p1 = doc.createElement("p");
    p1.textContent = "Scan for this device's passport";
    const p2 = doc.createElement("p");
    p2.textContent = url;
    doc.body.append(img, document.createElement("br"), strong, p1, p2);
    img.onload = () => w.print();
  }

  return (
    <div>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <div className="rounded-xl border border-line bg-white p-2">
          {dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- data URL generated client-side
            <img src={dataUrl} alt={`QR code linking to the public passport ${label}`} width={168} height={168} className="h-42 w-42" />
          ) : (
            <div className="h-42 w-42 animate-pulse rounded bg-neutral-soft" aria-label="Generating QR code" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-3">Public link (encoded in the QR)</p>
          <a href={url} target="_blank" rel="noreferrer" className="mono block text-brand underline-offset-2 hover:underline">
            {url}
          </a>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" className="btn btn-secondary py-1.5! text-xs" onClick={copy}>
              {copied ? "Copied ✓" : "Copy link"}
            </button>
            <a className={`btn btn-secondary py-1.5! text-xs ${dataUrl ? "" : "pointer-events-none opacity-50"}`} href={dataUrl ?? "#"} download={`${label}-qr.png`}>
              Download PNG
            </a>
            <button type="button" className="btn btn-secondary py-1.5! text-xs" onClick={printLabel} disabled={!dataUrl}>
              Print label
            </button>
          </div>
          {isLocalhost ? (
            <p className="rounded-lg bg-info-soft p-2.5 text-xs text-info">
              This link points to <strong>localhost</strong>, so it opens only on this computer. To scan it with a phone, set{" "}
              <code className="mono">PUBLIC_BASE_URL</code> to this computer&apos;s Wi-Fi address (see README → “Testing the QR on a phone”).
            </p>
          ) : null}
          {err ? <p className="text-xs text-bad">{err}</p> : null}
        </div>
      </div>
    </div>
  );
}
