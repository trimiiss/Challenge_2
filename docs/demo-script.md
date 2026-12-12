# Two-minute demo script

**Goal:** show a working PoC on the real Compellio Registry: create → QR → buyer page → verify → update to a new version → history, plus one incomplete-evidence example.

## Before recording (5 minutes, off camera)

1. Docker Desktop running → `npm run registry:pull` (official dcap-web v0.0.9) → `npm run registry:up` → wait until <http://localhost:8080/swagger> loads.
2. `npm run dev` → open <http://localhost:3000/workspace>.
3. If the list is empty: click **Load demo passports** (5 sequential Registry writes, ~30–60 s). Confirm three rows with **MATCH** badges.
4. Open a second tab with the public page of the **Norda Book 14** passport (the "Public ↗" link), and have the **New passport** form pre-filled in a third tab (fill everything except clicking *Register*).
5. Browser zoom 110–125 %, window ~1280 px wide; phone-sized window (or DevTools device mode, 390 px) ready for the buyer page.
6. Close notifications. Record at 1080p.

## Script (≈ 2:00)

| Time | Screen / clicks | Say |
|---|---|---|
| 0:00–0:12 | Landing page → **Refurbisher workspace** | "Refurbished laptops are cheaper and greener, but buyers can't see what was checked or repaired. ReLoop Passport gives each device a passport on the Compellio Registry." |
| 0:12–0:30 | Workspace: point at header **Registry connected**, then the table: TAR ID, version, **MATCH**, evidence gaps | "This is the refurbisher's workspace. Every row is a TAR in the Compellio Registry: we read the version and checksum live from the Registry and recompute the checksum ourselves." |
| 0:30–0:50 | Tab 3: pre-filled **New passport** form → scroll past evidence & lifecycle → **Register passport** → busy message → detail page with "Registered" banner, TAR ID, v1, checksum | "The shop records the device, components, repairs and evidence files, which are identified by SHA-256. Register sends canonical JSON to the Registry API; it deploys a contract on the chain and returns TAR ID, version 1 and the checksum." |
| 0:50–1:05 | Detail page right column: **QR code** → **Public page ↗** (phone-width window) | "Each passport gets a QR code for the device label. Scanning it opens the buyer page." |
| 1:05–1:25 | Buyer page (Norda Book 14): hero → **How well is this backed up?** → Life story labels → Evidence "Open document" | "The buyer sees grade, warranty, battery, every repair, and how each claim is backed: *Verified by checksum*, *Evidence attached — not independently verified*, *Declared by operator*, or *Missing*." |
| 1:25–1:40 | Scroll to **Can I trust this record?** → Registry MATCH + On-chain MATCH → open **Check it yourself**, change one letter → **MISMATCH** | "The page recomputes SHA-256 of the canonical data and compares it with the Registry and the smart contract. Change one character and it fails. This proves the record wasn't altered — not that it's true, and we say so." |
| 1:40–1:52 | Back to workspace → **Vela ProBook 15** row with "N to fix" → its public page with **Missing** labels | "Gaps are visible, not hidden: this laptop's repairs have no evidence, so buyers see *Missing*." |
| 1:52–2:00 | **Arkis Slim 13** detail → **Version history** v3 / v2 / v1 with change lists → "View v1 ↗" | "Updates are PUTs that create new versions; old versions stay readable in the Registry. Next: a six-week pilot with a refurbisher in Prishtina." |

## Backup plan if the Registry is slow or down

- Registration usually takes a few seconds; the busy text explains it. If it is slow, cut to the already-seeded passports (they are real Registry records) and say "this one was registered earlier".
- If the Registry container stopped: `npm run registry:up`, wait for Swagger, then refresh. The UI shows **Registry offline** and never shows fake data — if needed, show that state for 3 seconds as a feature ("no silent fallback").
- If the chain was wiped (`docker compose down -v`), old TAR IDs return *not found*: click **Reseed demo data** before recording again.
- Keep a pre-recorded 20-second clip of steps 0:30–0:50 as an insert.

## Capture checklist

Checked against the final video, [ReLoop_Passport_Demo.mp4](ReLoop_Passport_Demo.mp4) (1:48, 1080p, narrated and captioned).

- [x] Registry connected indicator visible at least once
- [x] TAR ID, version and checksum visible after creating
- [x] QR code visible and opened
- [x] Public page shows lifecycle, components, evidence labels
- [x] Verification: Registry MATCH + on-chain MATCH, then MISMATCH after editing
- [x] Incomplete-evidence example (Missing labels)
- [x] Version history with ≥ 2 versions and old version opened
- [x] Demo-data banner visible (fictional products)
- [x] Length ≤ 2:00
