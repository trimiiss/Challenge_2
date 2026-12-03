# ReLoop Passport — Adoption plan (first pilot in Kosovo)

> Status: **plan, not results.** No organisation has agreed to a pilot yet. Every number below is a target to measure, not an outcome achieved. Replace the bracketed placeholders only with facts you have confirmed.

> **Research update (Dec 2026):** the cited, fact-checked version of this plan is in [`reports/ReLoop Passport adoption plan.md`](../reports/ReLoop%20Passport%20adoption%20plan.md). Its key corrections are:
> - No EU act requires a laptop passport yet, and the Feb 2027 battery passport excludes laptop batteries, so sell trust to shops, not compliance.
> - Add pilot B: 2–3 shops, 50–150 laptops, about 3 months, to measure price and days-to-sale.
> - Set the scan-rate target at about 20%, based on observed rates (JRC 24%, EON 12%), not survey intent.
> - Test two prices: €9.99 per month for 20 passports, then €0.50 each, against a flat €0.75 per passport.
> - Treat donor and NGO laptop batches as a strong second channel.
>
> All organisations named there are targets, not partners.

## 1. Who it is for

| Role | Who | What they get |
|---|---|---|
| **First customer (pays)** | A small computer refurbisher / repair shop in Kosovo that buys used business laptops in lots, refurbishes them, and resells them with its own warranty. | A fast way to issue a passport per device that shows *what was checked and repaired*, with evidence, and that cannot be quietly rewritten later. A trust signal that differentiates it from anonymous marketplace sellers. |
| **End user (reads)** | A person or small business buying a refurbished laptop (in the shop, on social media or on a classifieds site). | Scan a QR on the device or open the link in the listing: condition, repairs, replaced parts, warranty, and an honest list of what is *not* backed by evidence. |
| **Secondary readers** | Institutional IT buyers (schools, NGOs, small offices buying batches); repairers; recyclers / e-waste collectors. | Batch-level confidence in condition and data wipe; parts history for repair; battery/material notes and take-back guidance at end of life. |

## 2. The problem we are betting on

Condition and repair history of refurbished laptops is scattered across paper job cards, chat messages and seller descriptions. A buyer cannot tell what was actually tested or replaced, so they discount the price or buy new. A refurbisher who *does* careful work has no cheap way to prove it.

**Hypothesis to test:** a refurbisher will spend ≤ 5 minutes per device to issue a passport if it helps them sell faster or at a better price, and buyers will open and read it.

## 3. What the pilot offers (matches the implemented PoC)

- Passport per device: identity, grade, battery health, components (with source of each claim), lifecycle events (received → inspected → repaired / part replaced → quality checked → resold), warranty, repair & recycling guidance.
- Evidence files (inspection reports, repair records, warranty cards, supplier declarations) referenced by SHA-256; public or private per file.
- Each passport is a TAR on the **Compellio Registry**; every update is a new version; anyone can check `SHA-256(JCS(data))` against the Registry checksum and the on-chain contract.
- Printable QR label per device; public mobile page with explicit labels: *Verified by checksum*, *Evidence attached — not independently verified*, *Declared by operator*, *Missing*, *Expired*.
- Clear statement on every page that integrity ≠ truth, and that this is not a certification.

## 4. Pilot design

- **Scope:** 1 shop, 20–30 refurbished laptops, 6 weeks.
- **Setup (week 0):** 1-hour onboarding at the shop; agree on the shop's standard inspection checklist and which documents they already produce; print QR labels.
- **Run (weeks 1–5):** shop issues a passport for each device as it is refurbished; QR on device and link in online listings. Weekly 15-minute check-in.
- **Close (week 6):** review metrics, interview the shop owner and 5–10 buyers, decide continue / change / stop.
- **Hosting for the pilot:** Registry on Etherlink testnet (as the challenge guide suggests for live tests) with a dedicated new wallet; app on a small VPS with operator login added (see "What must be built before a pilot").

## 5. How we reach the first shop

1. **List** 15–20 refurbishers / repair shops in Prishtina and Prizren from Google Maps, Facebook Marketplace and local classifieds that sell refurbished laptops under their own name.
2. **Direct outreach:** visit or message with a 2-minute demo video and a printed sample QR label; ask one question — *"How do you prove to a buyer what you fixed?"*
3. **Warm channels:** demo at BlockJump / University of Prishtina / local startup events and ask for introductions to shop owners and to IT buyers (schools, NGOs) who buy refurbished batches.
4. **Pilot invitation** with a one-page onboarding checklist (below) and a free pilot period.
5. **Institutional buyer angle:** an NGO or school that buys refurbished batches can *ask* its supplier for passports — a pull channel worth testing in parallel.

**Onboarding checklist (one page):** shop name and contact for the passport header · your current inspection steps · which documents you keep (job card, test log, warranty card) · who will enter data · printer for QR labels · consent to share anonymised pilot metrics.

## 6. What we will measure (targets, not results)

| Metric | How measured | Pilot target |
|---|---|---|
| Passport completeness | % of pilot devices with zero "Missing" labels at sale | ≥ 70 % |
| Time to create a passport | Timed for 10 devices (form open → Registry confirmed) | ≤ 5 min median |
| Buyer scan-to-read | Page opens with ≥ 30 s on page or scroll to "Life story" (simple privacy-friendly counter) | ≥ 50 % of scans |
| Evidence gaps found | Count of "Missing"/"Expired" flags raised and later fixed | Tracked, no target |
| Registry reliability | Failed / retried registrations | < 2 % |
| Shop willingness to continue | Exit interview: would continue at a stated price? | Yes, at ≥ €[X]/month |

## 7. Business model hypothesis

- **Hypothesis A — per shop:** monthly subscription (e.g. €15–30) including N active passports.
- **Hypothesis B — per passport:** small fee per issued passport (e.g. €0.30–1.00), suits low-volume shops.
- **What the pilot must prove first:** that shops will maintain passports without our help, and that buyers notice them. Pricing is only tested in the exit interview; no revenue is assumed.
- **Costs to watch:** live-network transaction fees per TAR registration/version (one contract per passport + one transaction per update), hosting, support time.

## 8. Assumptions and risks

| Assumption / risk | How we test or mitigate |
|---|---|
| Shops already record inspections in some form | Ask in the first outreach call; offer a default checklist if not |
| Buyers care enough to scan | Measure scan-to-read; also put the link in online listings, not only on the device |
| Data entry is too slow | Pre-filled templates per model; reuse previous passport; measure time |
| "Verified" is misread as "certified" | Labels and explanations already separate integrity from truth; test wording with buyers |
| Personal data leaks into a public record | Form guidance + review step; private notes are never registered; no buyer data stored |
| Regulatory overclaim | We do not claim compliance with the EU ESPR/DPP rules; we would map fields to them only with a proper legal/standards review |

## 9. What must be built before a real pilot (not in the PoC)

Operator login and per-shop accounts · hosting with HTTPS and a public URL for QR codes · testnet wallet funded from a faucet · backup of the local index · simple scan counter · model templates.
