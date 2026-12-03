/**
 * Registers the three demo passports through the running app (which talks to the real Registry).
 *   npm run dev          # in one terminal
 *   npm run seed         # in another;  npm run seed -- --replace  to register a fresh set
 */
const APP = process.env.APP_URL ?? "http://localhost:3000";
const replace = process.argv.includes("--replace");

async function main() {
  console.log(`Seeding demo passports via ${APP}/api/demo/seed${replace ? " (replace)" : ""} …`);
  console.log("Writes are sequential; each registration deploys a smart contract on the local chain.");
  const res = await fetch(`${APP}/api/demo/seed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ replace }),
  }).catch((e: Error) => {
    throw new Error(`Cannot reach the app at ${APP}. Is "npm run dev" running? (${e.message})`);
  });
  const json = (await res.json()) as { message?: string; created?: Array<{ passportId: string; tarId: string; version: number; label: string }>; error?: { message: string } };
  if (!res.ok) throw new Error(json.error?.message ?? `HTTP ${res.status}`);
  console.log(json.message);
  for (const c of json.created ?? []) console.log(`  ${c.passportId}  v${c.version}  ${c.label}\n    ${c.tarId}`);
}

main().catch((e) => {
  console.error("Seed failed:", (e as Error).message);
  process.exit(1);
});
