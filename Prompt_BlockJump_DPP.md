# Copy-paste  prompt — BlockJump Challenge 2: Digital Product Passports

You are the lead full-stack engineer working inside my current project workspace. **Build the working prototype, not just a plan.** The goal is to submit a strong entry to the BlockJump Open Innovation Challenge 2, “Product passports buyers can trust.” Work directly in the existing repo. If it is empty, scaffold the app. If code already exists, inspect it and preserve good work instead of blindly replacing it.

## 0. Read the official brief and integration guide first

Read the full challenge brief and the official Registry API getting-started guide before designing or coding:

- Challenge brief: https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_2_-_Digital_Product_Passports_v1.2.pdf
- Getting-started guide: https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf
- Compellio Registry source/docs: https://github.com/compellio/DCAP.Web

Also inspect the repository, available tooling, current package versions, and all existing README/config files. Use the official guide and the local Registry Swagger UI as the source of truth for API contracts. Do not invent endpoints or response shapes. If the documentation and assumptions conflict, follow the actual documentation and explain the decision in the README.

## 1. Non-negotiable challenge requirements

The official challenge asks for a working Proof of Concept that creates and manages Digital Product Passports using the **Compellio Registry API**, recording origin, composition, lifecycle, or compliance data. Show how a manufacturer/operator creates a passport and how a buyer, regulator, or recycler reads and trusts it.

Judging is weighted:
- **70% scope and functionality:** it works, uses the Registry API properly, and matches the report.
- **30% plan to adoption:** a real user/buyer and a credible way to reach them.

The submission requires all three items, plus the Registry API integration, or it is not scored:
1. Report of no more than four pages using Compellio’s template.
2. Code repository (public or private; if private, Compellio must be granted access).
3. Two-minute demo video showing the working PoC.

The deadline stated in the brief is **Sunday, 13 December 2026 at 23:59 CET**. Do not invent partnerships, certifications, customer commitments, test results, or claims of legal/regulatory compliance.

## 2. Product concept and positioning

Build **ReLoop Passport**, a trustworthy Digital Product Passport for **refurbished laptops and computers**. This narrow category is deliberate: it lets the demo show a believable product lifecycle—origin, declared components/materials, refurbishment, repairs, parts replaced, functional checks, resale, and recycling—without pretending to have complete factory supply-chain data.

Primary user: a local electronics refurbisher/repair shop in Kosovo that wants to prove what was checked and repaired before resale.

Reader/buyer: a person or small business evaluating a refurbished device. Secondary readers: repairers and recyclers who need product details and end-of-life guidance.

Core promise: **scan the QR code and see what is known, what evidence supports it, what changed over time, and what still has not been verified.** Evidence and verification state must be visible, not hidden in a generic dashboard.

Use only fictional, clearly marked demo products and organizations unless real information is explicitly supplied. Do not use real people’s personal information or real serial numbers. Do not claim ReLoop is certified or legally compliant. The prototype is a demonstration, not a substitute for statutory compliance advice.

## 3. Start with a brief, then execute

Before editing files, briefly report:
1. What stack/repo you found.
2. The official Registry workflow you will implement.
3. The smallest useful end-to-end build sequence.

Then continue straight into implementation; do not stop after presenting a plan or ask me questions unless a genuine blocker makes progress impossible. Make reasonable, documented choices. Keep the app runnable after each major step.

## 4. Required end-to-end experience

Build one polished, reliable vertical slice that works against the actual Compellio Registry API.

### A. Manufacturer/refurbisher workspace

Create a professional, responsive workspace where the operator can:
- Create a passport with product name, manufacturer/brand, model, device category, a unique demo product identifier, origin/manufacture information where known, refurbishment date, grade/condition, and warranty status.
- Record composition/components as declared data, with source/status labels. Do not fabricate precise material percentages unless labelled as illustrative sample data.
- Record lifecycle events such as manufactured/received, inspected, refurbished, repaired, component replaced, quality checked, resold, and recycled. Each event should have a timestamp, event type, actor/organization label, note, and evidence reference where applicable.
- Attach or reference evidence such as inspection reports, repair records, warranty documents, or supplier declarations. For the MVP, evidence can be uploaded locally or represented by a sample document/link, but label sample evidence clearly and make access behavior safe. Do not represent an unreviewed document as independently verified.
- See a passport list, latest Registry TAR ID, current version, creation/last-update status, checksum/proof status, and any missing evidence or data.
- Update a record by creating a new Registry version. Show the version number and preserve a readable version history. Never silently overwrite the old version or pretend the history exists if the Registry did not return it.

### B. Public buyer passport page

Create a mobile-first public page that opens from a QR code or shareable link. It must display:
- Product identity and condition/grade.
- Origin, manufacturer/brand, model, and known composition/components.
- A human-readable lifecycle timeline, including repairs, parts changes, inspections, and refurbishment.
- Warranty and current condition information when available.
- Repair/reuse/recycling guidance and a practical next step where relevant.
- Evidence links/metadata and clear statuses: for example `Verified by checksum`, `Declared by operator`, `Evidence attached—not independently verified`, `Missing`, or `Expired`.
- Compellio TAR ID, Registry version, Registry-reported checksum, and a clear verification result: `MATCH`, `MISMATCH`, or `UNAVAILABLE`.
- A plain-language explanation that a checksum/anchored history can help detect whether a recorded payload changed; it does **not** prove that the original real-world claim was truthful.

The public view must never reveal private operator notes, secrets, private keys, environment variables, or private evidence URLs.

### C. QR code and share flow

- Generate a QR code for each created passport that opens its public page.
- Include copy-link and download/print QR options if practical.
- The QR code should encode the app’s stable public URL/route, not a private API key or an arbitrary local file path.
- Make it obvious how to test the QR in the local demo. If the app runs only on localhost, say so in the README; do not claim that a localhost QR will work on another person’s phone without a reachable host/network setup.

### D. Trust and verification — the differentiator

Make integrity evidence a first-class feature. Follow the Compellio guide’s actual behavior:
- The Registry accepts a JSON record and returns a TAR with an ID, version, checksum and data.
- The current version can be read and a `PUT` update creates a new version while earlier versions remain readable.
- The guide describes verification as **SHA-256(JCS(payload))**, where JCS follows RFC 8785, matching the checksum recorded for the version.
- Implement checksum verification only using the actual Registry response and the correct payload covered by the official docs. Use a maintained RFC 8785/JCS implementation if available; do not write a casually approximated canonicalizer.
- Show an exact match, mismatch, or unavailable/error state. Never show a green “verified” badge just because the API request succeeded.
- Show version history from the Registry where supported. Explain what was changed between versions when you can derive it reliably.
- Explain in the UI that data integrity is not the same as real-world truth or certification.

## 5. Compellio Registry API integration — highest priority

The challenge guide provides a local Docker-based Registry workflow. In the documented local setup, the Registry API is at `http://localhost:8080`, Swagger is at `http://localhost:8080/swagger`, and the TAR endpoint example is `http://localhost:8080/api/v1/TAR`. The guide shows a JSON `POST` returning HTTP 201 and a TAR containing `id`, `version`, `checksum`, and `data`; a `GET` reads a record and a `PUT` adds a new version. **Confirm these details against the current official docs/Swagger before coding.**

Implementation requirements:
- Create a dedicated, typed Registry API adapter/service (do not scatter raw fetch calls throughout UI components).
- Use an environment variable such as `COMPELLIO_REGISTRY_BASE_URL=http://localhost:8080/api/v1/TAR`; add `.env.example` without real secrets.
- Keep Registry calls server-side through backend routes/server actions where possible, so the browser never receives credentials/configuration that should be private.
- Implement create, read-latest, update/new-version, read-historical-version, and verification capabilities that are actually supported by the official API. Handle URL encoding for TAR IDs correctly.
- Serialize TAR creation/update calls. The getting-started guide warns that parallel TAR registrations are not supported. Do not use `Promise.all` for Registry write operations; use a simple queue/mutex or sequential flow and display an understandable busy state.
- Handle Registry unavailable, slow startup, HTTP errors, malformed responses, duplicate submissions, and partial failures with useful UI messages. Do not silently fall back to fake Registry data.
- Provide a “Check Registry connection” action/health indicator if supported.
- Include a simple smoke-test script/instructions that prove a record can be created, read, updated to a new version, and verified against the local Registry.
- Do not add blockchain code of your own or invent smart contracts; the Compellio Registry is responsible for its documented anchoring workflow.
- Use the local chain first, as the guide recommends. A live testnet integration is optional and only worth doing if the local integration is already stable.
- Do not integrate BCBCTI as the main flow: the target is Challenge 2’s Digital Product Passport challenge, not Challenge 3’s cyber-threat-intelligence challenge.

Never commit a real private key. If the official compose file contains a known example key intended only for the local chain, do not reuse it for a live network. Keep any challenge-only wallet secrets in ignored local environment files.

## 6. Architecture and technology choices

First preserve the existing repo’s good choices. If the repo is empty, choose a simple, maintainable, demo-friendly architecture:
- TypeScript frontend (prefer Next.js App Router if no framework exists) with an accessible component system and a clean visual design.
- Server-side API adapter to Compellio Registry.
- A small local index of saved TAR IDs and display metadata so the operator can find passports again. Keep the Registry payload/version as the source of truth. A simple local persistence layer is acceptable for this PoC; document its limitations and never silently treat an old cached copy as the Registry’s current record.
- Schema validation for inputs and Registry responses.
- QR generation with a maintained library.
- Unit tests for payload validation, Registry adapter parsing, serialized write behavior, and checksum success/mismatch. Add at least one end-to-end happy-path test or an explicit manual test checklist.

Do not introduce microservices, Kafka, a vector database, AI agents, a complicated blockchain layer, or paid cloud dependencies unless the existing project truly needs them. The judging emphasis is a working Registry-integrated PoC, so use time to make that excellent.

## 7. Visual and UX quality bar

The app should look like a credible early-stage B2B product, not a generic generated template:
- Clean, modern visual hierarchy, precise typography, generous spacing, responsive layout, restrained color palette, consistent status styles, good empty/loading/error states.
- A dashboard focused on operational tasks, not decorative charts.
- A polished public passport page designed for someone scanning on a phone.
- Strong data readability, clear evidence labels, accessible contrast, semantic headings, keyboard navigation, and form validation.
- Use sample data to make the demo feel complete, but visibly mark it as demo data.
- Seed at least three fictional laptops: one complete, one with missing evidence, and one with a changed/new version that can demonstrate history. Register TARs sequentially, not concurrently.
- Provide a “Reset/reseed demo data” process only if it is safe, clearly explained, and does not destroy unrelated user data.

## 8. Adoption plan: earn the 30%

Create a concise, evidence-honest adoption plan for a first pilot in Kosovo:
- Initial customer: a computer refurbisher/repair shop that resells refurbished laptops.
- End users: buyers who want to assess condition and repair history; secondary users can be institutional IT buyers and recyclers.
- Pain point: repair/condition history and evidence are fragmented across paper, chats, and seller descriptions, reducing buyer trust.
- Pilot offer: a limited pilot where one shop issues passports for a small batch of refurbished laptops and prints/scans QR codes.
- Acquisition route: direct outreach to local computer/repair shops, demonstration at local university/startup/industry networks, and a pilot invitation with a simple onboarding checklist. Do not claim any organization has agreed unless the project owner has confirmed it.
- Validation metrics: percentage of pilot devices with complete passports, time to create a passport, buyer scan-to-information completion, number of evidence gaps detected, and pilot-shop willingness to continue. Treat these as targets to measure, not results already achieved.
- Business model hypothesis: monthly fee per shop or per active passport after validating willingness to pay. State assumptions and what the pilot needs to prove.
- Keep the plan short, concrete, and aligned with implemented features. Do not promise regulatory compliance without a proper legal/standards basis.

Create `docs/adoption-plan.md` and summarize this in the eventual report draft.

## 9. Required project files and submission preparation

Create or update:
- `README.md`: one-command/clear setup steps, prerequisites, environment variables, how to start the official Compellio Registry, how to run the app, how to populate sample records, how to run tests, demo flow, known limitations, and troubleshooting.
- `.env.example`: safe placeholders only.
- `.gitignore`: ignore `.env*` except `.env.example`, secrets, private keys, local runtime/index data, uploads, and build artifacts as appropriate.
- `docs/architecture.md`: concise architecture diagram (Mermaid is fine), request flow, data ownership/source of truth, and trust/verification explanation.
- `docs/adoption-plan.md`: real first-user, outreach, pilot, metrics, assumptions.
- `docs/demo-script.md`: timed two-minute demo with exact click sequence, spoken narrative, and backup plan if the Registry is slow.
- `docs/submission-report-draft.md`: a report draft of at most four pages when exported, organized to fit Compellio’s official template. If the official template cannot be obtained from the repo/site, state clearly that this is a draft to transfer into that template; do not claim it is already in the official template. Include problem/user, solution, implemented workflow, proof of actual Registry API integration, technical design, limits, adoption plan, screenshots/links placeholders, and what remains to validate. Never invent results.
- `docs/acceptance-checklist.md`: test cases mapped to the challenge’s criteria.

Do not claim the submission is complete until each required deliverable is actually prepared. The challenge’s final submission consists of the report, repository, and a two-minute demo video; prepare a script and capture checklist, but do not claim a video was recorded unless you actually created it.

## 10. Acceptance criteria — use these as a definition of done

The implementation is not done until all achievable items below pass:

1. The app boots using documented steps from a clean checkout.
2. The user can check the actual local Registry connection.
3. The operator can create a DPP payload and register it through the real Compellio Registry API.
4. The UI displays the TAR ID, returned version, checksum, and data accurately.
5. The operator can reopen a registered passport after a browser refresh using its saved TAR ID/index.
6. Updating a passport creates a new Registry version; the prior version remains inspectable.
7. The public page displays product origin, declared composition/components, lifecycle events, and evidence states wherever data is available.
8. The QR code resolves to the correct public passport route.
9. Checksum verification gives a precise match/mismatch/unavailable result based on the correct payload and Registry checksum. It does not falsely mark data verified.
10. Multiple Registry writes are serialized rather than fired in parallel.
11. Failure states are useful and do not display fictitious successful registrations.
12. At least one incomplete-evidence example and one version-history example work in the live demo.
13. No keys or credentials are committed; public pages do not expose private data.
14. Tests, lint, and production build pass, or any remaining failure is precisely documented.
15. The README provides a reproducible two-minute demo path.
16. The report draft and adoption plan match the actual implementation and contain no fabricated claims.

## 11. Working method

- Inspect before changing; reuse what is good.
- Implement in small milestones, keep the app runnable, and run checks after each milestone.
- Prefer readable, typed code with clear error messages over unnecessary abstraction.
- Verify npm package APIs and versions rather than guessing.
- Do not hide failures, hardcode a fake successful response, or build a mock-only integration. Mocks are allowed in unit tests only and must be clearly separated from the real integration.
- Do not stop when the UI looks good. The Compellio Registry integration is the core technical requirement.
- When done, tell me exactly what you built, files added/changed, commands executed, test/build results, the Registry setup steps I must run, and any remaining blockers. Be candid about anything not completed.

**Priority order:** (1) real Compellio Registry create/read/update integration; (2) trustworthy public passport + QR; (3) version/checksum verification; (4) polished user journey; (5) tests and reproducible setup; (6) adoption/report/demo deliverables. Build a small complete system that visibly works, not a broad unfinished platform.
