# Acceptance checklist

These tests map to the challenge criteria and to the definition of done in the build brief.

**Status key**

- ✅ verified on 2026-11-30 against the local Registry stack (patched DCAP.Web build `bd26551` + Anvil chain 31337), and re-verified on 2026-12-02 against the **official `ghcr.io/compellio/dcap-web:v0.0.9`** image (smoke test, screenshots and demo recording)
- 🔲 manual check still to do before recording or submitting

**Environment:** Windows 11, Node 24.15, Docker Desktop 29.7, Next.js 16.4.6.

## A. Challenge criteria → evidence

| Challenge requirement | Where it is shown | Test |
|---|---|---|
| Creates and manages DPPs through the Compellio Registry API | Workspace create/update; `src/lib/registry/client.ts` | 3, 6, smoke |
| Records origin, composition, lifecycle or compliance data | Passport payload: product origin, components, lifecycle events, evidence, warranty, end of life | 7 |
| Manufacturer creates the passport | `/workspace/new` | 3 |
| Buyer / regulator / recycler reads and trusts it | `/passport/{chain}/{address}` + verification panel | 7, 8, 9 |
| Working PoC (70 % scope/functionality) | All of section B | — |
| Plan to adoption (30 %) | `docs/adoption-plan.md` | 16 |

## B. Definition-of-done tests

| # | Test | How | Result |
|---|---|---|---|
| 1 | App boots from documented steps | README Quick start: `npm install`, `.env.local`, `npm run registry:up`, `npm run dev` | ✅ dev server ready in ~2 s; `/workspace` 200 |
| 2 | Check the actual Registry connection | Header indicator / **Check connection**; `GET /api/health` | ✅ `reachable:true, swagger:true`, chain 31337 reachable. With the Registry stopped, shows *Registry offline* (✅ checked in the browser on 2026-12-05) |
| 3 | Create a DPP and register it via the real Registry | `/workspace/new` → Register; or **Load demo passports** | ✅ seed created RLP-2026-0001…0003 (6 writes incl. profile, ~20 s); each returned 201 + TAR |
| 4 | UI shows TAR ID, version, checksum, data accurately | Detail page "Compellio Registry record" + raw TAR data | ✅ values read live from `GET /api/v1/TAR/{id}`; returned data must equal the sent JCS payload or the write is rejected |
| 5 | Reopen after browser refresh | Workspace list is built from `.data/index.json` + live Registry reads | ✅ list and detail pages render after server restart |
| 6 | Update creates a new Registry version; prior version inspectable | Detail → **Update → vN+1**; history; `?v=1` | ✅ RLP-2026-0003 at v3; `/passport/…?v=1` shows "earlier record" banner and grade C; smoke test step 4–5 |
| 7 | Public page shows origin, components, lifecycle, evidence states | `/passport/31337/<address>` | ✅ complete device: 28× "Verified by checksum"; incomplete device: 4× "Missing" |
| 8 | QR resolves to the correct public route | Detail page QR → decode/scan | ✅ QR encodes `PUBLIC_BASE_URL/passport/<chain>/<address>` from the TAR ID; ✅ decoded the QR PNG on 2026-12-05 and it matches the public route; LAN host serves the public page (200) and blocks the workspace (403). ✅ scanned with a real phone on the same Wi-Fi on 2026-12-06: the public passport page opened |
| 9 | Checksum verification precise: MATCH / MISMATCH / UNAVAILABLE | Verification panel; "Check it yourself"; unit tests | ✅ Registry MATCH and on-chain MATCH (smoke step 6); edited payload → MISMATCH (smoke step 7, unit tests); missing or malformed checksum → UNAVAILABLE (unit tests) |
| 10 | Registry writes serialised | Unit test `queue.test.ts`; live test with 4 concurrent API calls | ✅ max in flight = 1; live: responses at ~5.3 s, ~9.5 s, ~13.6 s (sequential); duplicate idempotency key → one TAR |
| 11 | Useful failure states, no fake registrations | Stop Registry → create; unknown TAR; invalid input; official image update bug | ✅ unknown TAR → "not found"; invalid input → 400 with field issues; PUT on a pre-v0.0.8 image → clear "double 0x prefix" message telling you to pull v0.0.8+ (unit test); ✅ checked in the browser on 2026-12-05 with the Registry stopped: the form shows *The Compellio Registry cannot be reached* and the passport count is unchanged |
| 12 | Incomplete-evidence and version-history examples work live | Seeded RLP-2026-0002 and RLP-2026-0003 | ✅ |
| 13 | No keys committed; public pages expose no private data | `.gitignore`; private note grep; private evidence route | ✅ `.env*`, `.data/`, `registry/.env` ignored; only the publicly known Anvil key is in the compose file (labelled). Private note absent from public HTML; private evidence file → 403; random hash → 403; workspace via LAN Host → 403 |
| 14 | Tests, lint, production build pass | `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` | ✅ (see the final run in the README or terminal) |
| 15 | README gives a reproducible two-minute demo path | README "Two-minute demo path" + `docs/demo-script.md` | ✅ |
| 16 | Report draft and adoption plan match the implementation; no fabricated claims | `ReLoop_Passport_PoC_Report_Bledi_Rexha.pdf`, `docs/adoption-plan.md` | ✅ final report filled in (team, contact, repository, video); no partners or results claimed |

## C. Smoke test output (`npm run smoke`)

```
1. Health                      PASS
2. Create (POST)               PASS  version 1, data echo, SHA-256(JCS(data)) == Registry checksum (≈5.5 s)
3. Read latest (GET)           PASS
4. Update (PUT)                PASS  version 2, same id, checksum matches
5. History                     PASS  v1 still readable, checksum unchanged
6. On-chain anchoring          PASS  getChecksum(0) and getChecksum(1) match; totalVersions == 2
7. Tamper detection            PASS  edited payload → MISMATCH
8. Error handling              PASS  unknown id → not_found; unreachable → unreachable
9. Checksum mode (info)        Registry hashes the raw request body → ReLoop sends JCS
ALL CHECKS PASSED
```

On 2026-11-30 the official image of that time failed step 4 with HTTP 500 (`invalid string length: eth_estimateGas`). Compellio fixed this in **dcap-web v0.0.8**; on the official **v0.0.9** image (2026-12-02) the update, history and on-chain steps pass. See README, "Registry update bug (fixed in v0.0.8)".

## D. Manual checklist before recording

Run in Chrome on 2026-12-05 against `ghcr.io/compellio/dcap-web:v0.0.9` (production build, `npm start`).

- [x] `npm run registry:up` and Swagger loads at :8080/swagger (HTTP 200)
- [x] Workspace shows three demo passports, each with a MATCH badge
- [x] Create a new passport → TAR ID, v1, checksum and a "Registered" banner appear
- [x] Update it → v2; the history shows the change list; "View v1" opens the older version
- [x] Public page on a 390 px-wide window: readable, no horizontal scroll (scrollWidth 390 = clientWidth 390)
- [x] "Check it yourself": edit one character → MISMATCH; Reset → MATCH
- [x] Download QR PNG and Print label work (PNG downloads; label window opens and calls print)
- [x] Stop the Registry (`docker stop reloop-registry-registry-api-1`) → header shows offline; create shows an error and registers nothing; restart it
- [x] Keyboard: Tab through the form, buttons and links; focus ring visible (outline on links/buttons, green ring on inputs)
- [x] Scan the QR with a real phone on the same Wi-Fi (`PUBLIC_BASE_URL` set to the LAN IP, see README); done on 2026-12-06
