import Link from "next/link";
import { Badge, CheckBadge } from "@/components/Badge";
import { RegistryStatus } from "@/components/RegistryStatus";
import { SeedButton } from "@/components/SeedButton";
import { listPassports, publicPath } from "@/lib/services/passports";

export const dynamic = "force-dynamic";

export default async function WorkspacePage() {
  let items: Awaited<ReturnType<typeof listPassports>> = [];
  let indexError: string | null = null;
  try {
    items = await listPassports();
  } catch (e) {
    indexError = (e as Error).message;
  }
  const hasSeeded = items.some((i) => i.entry.seeded);
  const offline = items.length > 0 && items.every((i) => !i.ok);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Passports</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-3">
            Every passport is a TAR in the Compellio Registry. Versions, checksums and data below are read live from the Registry; this workspace only keeps
            the list of TAR IDs and your private notes.
          </p>
        </div>
        <SeedButton hasSeeded={hasSeeded} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section aria-labelledby="list-h" className="card overflow-hidden">
          <h2 id="list-h" className="sr-only">
            Passport list
          </h2>
          {indexError ? <p className="p-6 text-sm text-bad">{indexError}</p> : null}
          {offline ? (
            <p className="border-b border-line bg-bad-soft px-4 py-3 text-sm text-bad">
              The Registry could not be reached, so current versions and checksums cannot be shown. Cached values are not displayed as current.
            </p>
          ) : null}
          {items.length === 0 && !indexError ? (
            <div className="p-10 text-center">
              <p className="font-semibold">No passports yet</p>
              <p className="mt-1 text-sm text-ink-3">Create one, or load the three demo laptops.</p>
              <Link href="/workspace/new" className="btn btn-primary mt-4">
                Create a passport
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-line bg-canvas text-left text-xs uppercase tracking-wide text-ink-3">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-semibold">
                      Passport
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">
                      Registry
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">
                      Checksum
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">
                      Evidence gaps
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map((it) => (
                    <tr key={it.entry.passportId} className="align-top hover:bg-canvas/60">
                      <td className="px-4 py-3">
                        <Link href={`/workspace/${it.entry.passportId}`} className="font-semibold text-ink hover:text-brand">
                          {it.productName ?? it.entry.title}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
                          <span className="mono">{it.entry.passportId}</span>
                          {it.grade ? <Badge tone="neutral">Grade {it.grade}</Badge> : null}
                          {it.entry.seeded ? <Badge tone="info">demo</Badge> : null}
                        </div>
                        <div className="mono mt-1 max-w-[260px] truncate text-[11px] text-ink-3" title={it.entry.tarId}>
                          {it.entry.tarId}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {it.ok ? (
                          <>
                            <span className="font-semibold">v{it.version}</span>
                            <div className="text-xs text-ink-3">updated {new Date(it.entry.lastWriteAt).toLocaleDateString()}</div>
                            {it.versionDrift ? <div className="text-xs text-warn">Registry has a newer version than this workspace wrote</div> : null}
                          </>
                        ) : (
                          <Badge tone="bad" title={it.error}>
                            unavailable
                          </Badge>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {it.ok && it.verification ? <CheckBadge result={it.verification} /> : <CheckBadge result="UNAVAILABLE" />}
                        {it.checksum ? <div className="mono mt-1 text-[11px] text-ink-3">{it.checksum.slice(0, 14)}…</div> : null}
                      </td>
                      <td className="px-3 py-3">
                        {it.ok ? it.gaps ? <Badge tone="warn">{it.gaps} to fix</Badge> : <Badge tone="ok">none</Badge> : <span className="text-ink-3">—</span>}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Link href={`/workspace/${it.entry.passportId}`} className="btn btn-ghost px-2! py-1! text-xs">
                            Manage
                          </Link>
                          {publicPath(it.entry.tarId) ? (
                            <Link href={publicPath(it.entry.tarId)!} className="btn btn-ghost px-2! py-1! text-xs" target="_blank">
                              Public ↗
                            </Link>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <RegistryStatus />
          <section className="card p-4 text-sm text-ink-2">
            <h2 className="text-sm font-semibold text-ink">How trust works here</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs">
              <li>Each passport version is sent to the Registry as canonical JSON (RFC 8785).</li>
              <li>The Registry anchors SHA-256 of that JSON in a smart contract, one per passport.</li>
              <li>
                <strong>MATCH</strong> means the data we read back hashes to the recorded checksum. It shows the record was not altered — not that the claims
                in it are true.
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
