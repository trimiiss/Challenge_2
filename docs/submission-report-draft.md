# ReLoop Passport — Submission report (DRAFT)

> **This is a draft to copy into Compellio's official report template.** The template was not available in this repository or on the challenge pages we could read, so this text is **not** yet in the official template. Keep the final version to **4 pages or fewer**. Replace every `[placeholder]` before you submit. Do not add results that have not been measured.

**Challenge:** BlockJump Open Innovation Challenge 2 — Digital Product Passports
**Team:** [names] · **Contact:** [email] · **Repository:** [URL; if private, give Compellio access] · **Demo video:** [URL, 2 min]

---

## 1. Problem and users

Refurbished laptops are cheaper and lower-impact than new ones, but buyers cannot see what was checked, repaired or replaced. That history sits in paper job cards, chat messages and seller descriptions. Careful refurbishers have no cheap, credible way to prove their work, and buyers discount every refurbished device for the same reason.

- **First customer:** a small computer refurbisher or repair shop in Kosovo that resells refurbished laptops with its own warranty.
- **Readers:** buyers (individuals and small businesses), institutional IT buyers purchasing batches, repairers and recyclers.

## 2. Solution

**ReLoop Passport** gives each refurbished laptop a Digital Product Passport registered on the **Compellio Registry**. Buyers scan the QR code and see:

- what is known about the device;
- what evidence supports each claim;
- what changed over time;
- what has *not* been verified.

The passport records:

- **Identity and origin:** brand, model, category, demo product ID, year and country of manufacture (if known).
- **Condition:** grade, battery health, refurbishment date, warranty status and end date.
- **Declared components:** each with the source of the claim and whether it is original or replaced. Material notes are labelled illustrative.
- **Lifecycle events:** received, inspected, repaired, component replaced, quality checked, refurbished, resold, recycled. Each has a time, an actor and linked evidence.
- **Evidence:** inspection reports, repair records, warranty cards and supplier declarations, referenced by SHA-256. Each file is public or private.
- **Repair, take-back and recycling guidance.**

Every claim carries one explicit label:

- *Verified by checksum*
- *Evidence attached — not independently verified*
- *Declared by operator*
- *Missing*
- *Expired*

## 3. Implemented workflow (what the PoC does today)

1. **Create.** The refurbisher fills in the workspace form and attaches evidence files. The server validates the input and sends the passport to the Registry as RFC 8785 (JCS) canonical JSON. The Registry returns TAR ID, version 1, checksum and data (HTTP 201). The app checks that the returned data equals what was sent before showing *Registered*.
2. **QR.** Each passport gets a QR code with copy, download and print. It encodes `/passport/<chainId>/<contractAddress>`, built from the TAR ID.
3. **Read.** The buyer page reads the TAR from the Registry on every visit and never serves a cache. It shows identity, condition, warranty, a life-story timeline, components, origin, evidence, gaps and guidance.
4. **Verify.** The server computes `SHA-256(JCS(data))` and compares it with the Registry checksum and with `getChecksum(version−1)` read from the passport's smart contract. The result is **MATCH**, **MISMATCH** or **UNAVAILABLE**. A "Check it yourself" box re-runs the hash in the visitor's browser and reads the on-chain checksum from the smart contract itself, so it does not trust the ReLoop server; editing one character turns the result into MISMATCH.
5. **Update.** Editing sends `PUT` to the Registry, which adds a new version. Stale edits (409) and no-op edits are refused. The history view reads every version from the Registry and lists what changed.
6. **Gaps.** Repairs without evidence, missing inspections, warranties without an end date and expired documents are flagged to both the operator and the buyer.

Demo data: three fictional laptops — complete; missing evidence; three versions.

## 4. Use of the Compellio Registry API (proof of integration)

| Operation | Registry call |
|---|---|
| Register passport / TAR Profile | `POST /api/v1/TAR` |
| Read current version | `GET /api/v1/TAR/{tarId}` |
| Read a specific version | `GET /api/v1/TAR/version/{tarId}:{n}` |
| New version | `PUT /api/v1/TAR/{tarId}` |
| Health | `GET /swagger/v1/swagger.json` |

- **TAR Profiles.** Following *Data initialization* in the DCAP.Web README, as the guide asks:
  - the root profile asset schema is registered first;
  - the ReLoop asset profile's `@context` points to the root schema;
  - every passport's `@context` points to the ReLoop profile.
- **One write at a time.** All writes go through a single serial queue, as the guide requires ("parallel registrations are not supported"). Double submits are collapsed with idempotency keys.
- **Reproducible test.** `npm run smoke` runs create → read → update → history → Registry and on-chain checksum checks against the live local Registry. [Paste the smoke output or a screenshot.]
- **Registry issue found.** On the official image of the time (`ghcr.io/compellio/dcap-web:latest`, built 2026-10-08), `PUT` failed with HTTP 500, so no new version could be created: TAR IDs already contain the `0x` contract address and the update code added a second `0x`. We worked around it with a one-line source fix (`registry/patch/Dockerfile`). Compellio fixed the issue in **dcap-web v0.0.8**; the PoC now runs on the official **v0.0.9** image.

Screenshots: [workspace list] · [create result with TAR ID] · [public page] · [verification MATCH / MISMATCH] · [version history].

## 5. Technical design

- **Stack:** Next.js 16 and TypeScript. Server-side Registry adapter validated with zod. RFC 8785 canonicalisation with the `canonicalize` package. Read-only on-chain reads with `viem`. `qrcode` for QR codes. vitest for tests.
- **Data ownership:**
  - The Registry is the source of truth for passport content, versions and checksums.
  - A local index stores only the passport-number → TAR ID mapping and private operator notes. Private notes are never registered.
  - Evidence files are stored by content hash. A file is served only if the current passport marks it public and its bytes still match the registered hash.
- **Failure handling:** typed errors for unreachable, timeout, not found, HTTP error and malformed response. The UI never shows fake success: no fallback data, and no green badge on HTTP success alone.
- **Quality (2026-11-30):**
  - 38 unit tests pass;
  - lint and type-check are clean;
  - the production build passes;
  - the end-to-end smoke test against the local Registry and chain passes all checks.

## 6. Limits (honest)

- Integrity is not truth. A matching checksum shows a record was not changed; it does not show the refurbisher's claims are correct. Evidence is not independently reviewed. The UI states this on every page.
- PoC scope:
  - no operator login (the workspace is restricted to localhost);
  - single-process local index;
  - local chain only (testnet not tested);
  - the QR works on a phone only with a LAN or public host.
- No claim of compliance with the EU ESPR or DPP rules, and no certification.
- Requires dcap-web v0.0.8 or later for updates (the repository pins v0.0.9).

## 7. Plan to adoption

Summary of `docs/adoption-plan.md`:

- **First users (targets, not partners):** retailers that already sell used stock (Gjirafa50 Outlet, Macintoks, MerrJep company sellers). Second channel: donor and NGO school laptop batches (e.g. Labdoo, UNICEF-backed programmes).
- **Pilots:** A, 1 shop, 20–30 laptops, 6 weeks (feasibility); B, 2–3 shops, 50–150 laptops, about 3 months, with a matched comparison for price and days-to-sale.
- **Metrics (targets, not results):** ≥ 90 % of devices passported; median ≤ 5 min per passport; ≥ 20 % of sold devices scanned (observed benchmarks: JRC 24 %, EON 12 %); < 2 % failed registrations; ≥ 2 shops paying or signing a letter of intent after Pilot B.
- **Business model hypothesis:** €9.99 a month including 20 passports, then €0.50 each, tested against a flat €0.75 per passport. Donor batches €1–2 per device. Kosovo is a validation market (about €2k–14k a year, estimate); revenue comes from donors, Albania and EU refurbishers.

## 8. What remains to validate

- That shops will keep passports up to date without help, and how long that takes.
- That buyers scan, read and value the passport, and which labels they misunderstand.
- Live-network cost per passport and per update on a testnet.
- Operator authentication, hosting, and a review of which fields map to future DPP requirements.

---

*Report-writing checklist:* move into the Compellio template · ≤ 4 pages · fill every placeholder · add 3–5 screenshots · link the repository and the 2-minute video · no unconfirmed partners or results.
