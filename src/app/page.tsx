import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function Home() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <Logo />
        <Link href="/workspace" className="btn btn-secondary">
          Open workspace
        </Link>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand">Proof of concept · BlockJump Challenge 2</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Product passports for refurbished laptops that buyers can check.</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-2">
          Scan the QR code on a refurbished laptop and see what is known, what evidence supports it, what changed over time, and what has not been
          verified. Each passport is registered as a TAR on the Compellio Registry, so its history cannot be rewritten silently.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/workspace" className="btn btn-primary px-5! py-2.5!">
            Refurbisher workspace
          </Link>
          <Link href="/workspace/new" className="btn btn-secondary px-5! py-2.5!">
            Create a passport
          </Link>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-3">
          {[
            ["1 · Record", "The refurbisher records the device, components, repairs, tests and evidence files. Evidence is referenced by SHA-256 hash."],
            ["2 · Register", "The passport is sent to the Compellio Registry as canonical JSON. A smart contract anchors its checksum; updates add versions."],
            ["3 · Check", "Buyers scan the QR. The page re-reads the Registry, recomputes the checksum, and labels every claim by how well it is backed up."],
          ].map(([t, d]) => (
            <div key={t} className="card p-5">
              <p className="font-semibold">{t}</p>
              <p className="mt-1.5 text-sm text-ink-3">{d}</p>
            </div>
          ))}
        </div>

        <p className="mt-12 max-w-2xl text-xs text-ink-3">
          All products, organisations and documents in this demo are fictional. ReLoop Passport is not a certification scheme and does not claim legal or
          regulatory compliance. A matching checksum shows a record was not changed; it does not prove the record is true.
        </p>
      </main>
    </div>
  );
}
