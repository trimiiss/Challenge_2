# ReLoop Passport — Architecture

## Overview

```mermaid
flowchart LR
  subgraph Browser
    OP[Operator workspace<br/>/workspace]
    BU[Buyer page<br/>/passport/chain/address<br/>opened from QR]
  end

  subgraph "Next.js app (server)"
    API[Route handlers<br/>/api/passports, /api/health,<br/>/api/evidence, /api/demo/seed]
    SVC[Passport service<br/>validate · build payload · diff · trust labels]
    VER[Verifier<br/>SHA-256 of JCS of data]
    RC[Registry adapter<br/>typed, zod-validated]
    Q[(Serial write queue<br/>+ idempotency keys)]
    IDX[(Local index .data/index.json<br/>passport no. → TAR ID,<br/>private notes)]
    EV[(Evidence files .data/evidence/sha256)]
  end

  subgraph "Compellio stack (Docker)"
    REG[Compellio Registry API<br/>DCAP.Web :8080<br/>/api/v1/TAR]
    CH[(Local EVM chain<br/>Anvil :8545)]
  end

  OP --> API --> SVC
  BU --> SVC
  SVC --> RC --> Q --> REG
  SVC --> VER
  VER -- read-only eth_call getChecksum --> CH
  REG -- deploys one TAR contract per passport,<br/>push checksum per version --> CH
  SVC --> IDX
  SVC --> EV
```

## Request flows

**Create (operator → Registry)**
1. Form posts `PassportInput` (+ idempotency key) to `POST /api/passports`.
2. Server validates the input with zod.
3. It makes sure the TAR Profile chain from the DCAP.Web README's **Data initialization** exists. This is what the guide asks for ("a record points to a profile that describes its type"). If missing, it registers each link once, in order:
   1. the **root profile asset schema** (the README payload, verbatim);
   2. the **ReLoop asset profile**, with `@context = [<root schema TAR ID>, {…}]`, modelled on the README's DCAP profile;
   3. every passport, with `@context = <ReLoop profile TAR ID>`.
4. It allocates a passport number (`RLP-YYYY-NNNN`) and builds the payload.
5. The Registry adapter sends `POST /api/v1/TAR` with the **RFC 8785 (JCS) canonical JSON** as the body, through a single FIFO queue (no parallel registrations, per the guide).
6. The Registry deploys a TAR contract and returns `{ id, receipt, data, checksum, version: 1 }` (HTTP 201). The response is schema-checked; the returned `data` must be identical (after JCS) to what was sent, otherwise it is treated as a failure.
7. Only then is the TAR ID written to the local index.

**Update** — `PUT /api/passports/{passportId}` with `expectedVersion`. The server re-reads the latest version from the Registry, rejects stale edits (409), refuses no-op edits, sends `PUT /api/v1/TAR/{id}`, and requires the returned version to be higher.

**Read (buyer)** — `/passport/{chainId}/{contractAddress}[?v=N]` rebuilds the TAR URN `urn:tar:eip155.{chainId}:{address}` and reads `GET /api/v1/TAR/{id}` or `GET /api/v1/TAR/version/{id}:{N}` from the Registry **on every request**. Nothing is served from cache. If the Registry is down the page says so.

**History** — versions 1…latest are read one by one via `/version/{id}:{n}`; consecutive versions are diffed field by field.

## Registry endpoints used

| Purpose | Call | Source |
|---|---|---|
| Create TAR | `POST /api/v1/TAR` → 201 TAR | Guide step 3; `TARController.Post` |
| Latest version | `GET /api/v1/TAR/{tarId}` | Guide step 4; `TARController.GetByTokenId` |
| Specific version | `GET /api/v1/TAR/version/{tarId}:{n}` | Guide step 4; `TARController.GetByIdAndVersion` |
| New version | `PUT /api/v1/TAR/{tarId}` → 201 TAR | Guide step 4; `TARController.Update` |
| Health | `GET /swagger/v1/swagger.json` | Guide: Swagger UI at `/swagger` |

TAR IDs contain colons and are URL-encoded (`encodeURIComponent`) in paths.

## Data ownership — what lives where

| Data | Where | Public? | Source of truth |
|---|---|---|---|
| Passport payload (product, components, lifecycle, evidence hashes, warranty, guidance) | Compellio Registry (off-chain JSON) | **Yes** — anyone with the TAR ID can read it | Registry |
| Checksum per version | Registry + TAR smart contract on-chain | Yes | Chain (anchored by the Registry) |
| Passport number → TAR ID list | `.data/index.json` | No | Pointer only; never displayed as current data |
| Private operator notes | `.data/index.json` | **No** — never sent to the Registry | Local |
| Evidence files | `.data/evidence/<sha256>` | Only if the passport marks the file `publicFile: true` | File bytes; integrity via the hash in the passport |

Because the Registry has no authentication in the local setup and its data is readable by anyone, the payload is designed to be public: no personal data, no buyer data, no private URLs.

## Trust and verification

For each version shown, the server computes:

1. `computed = SHA-256( JCS(tar.data) )` — `canonicalize` package (RFC 8785 reference implementation) + Web Crypto.
2. **Registry check:** `computed` vs `tar.checksum` → `MATCH` / `MISMATCH` / `UNAVAILABLE`.
3. **On-chain check:** `getChecksum(version − 1)` on the TAR contract (zero-based on-chain indices), read via JSON-RPC with `viem` → `MATCH` / `MISMATCH` / `UNAVAILABLE` (e.g. chain not configured or a different chain).
4. **Overall:** `MISMATCH` if any comparison mismatches; `MATCH` if the Registry check matches; otherwise `UNAVAILABLE`. A successful HTTP response alone never produces a green badge.

The public page also includes **"Check it yourself"**: the visitor's browser hashes the canonical JSON and reads `getChecksum(version−1)` from the passport's smart contract directly over `PUBLIC_CHAIN_RPC_URL`, so this check does not depend on trusting the ReLoop server. Editing a single character shows `MISMATCH`.

Evidence files are content-addressed. Each time a passport is displayed the stored files are re-hashed; a file whose bytes no longer match the registered hash is labelled *File does not match registered hash* and is not served.

**What this does and does not prove.** A match shows the record has not changed since registration and that versions cannot be rewritten silently. It does not prove the refurbisher's statements are true. The UI says this next to every verification result, and labels each claim separately: *Verified by checksum* (file unchanged), *Evidence attached — not independently verified*, *Declared by operator*, *Missing*, *Expired*.

## Why the body is sent as JCS

The guide defines verification as `SHA-256(JCS(payload))`. We tested the running Registry with `npm run smoke`, step 9. It hashes the **raw request body** as received: for a non-canonical body, the Registry checksum matches SHA-256 of the raw text, not of its JCS form. ReLoop therefore always sends the JCS form as the body. Then the raw body *is* `JCS(payload)`, so the guide's check holds exactly. A client that sends pretty-printed JSON would get checksums that a JCS-based verifier cannot reproduce.

Also confirmed by the smoke test: TAR IDs returned by the local Registry contain the `0x`-prefixed contract address (`urn:tar:eip155.31337:0xe7f1…`). On-chain version indices are zero-based (`getChecksum(0)` = Registry version 1).

## Write serialisation and failure handling

- One process-wide `SerialQueue` (stored on `globalThis` so dev hot reload does not duplicate it) wraps every `POST`/`PUT`. Concurrent requests wait their turn; the header shows queued writes.
- `InFlightDeduper` collapses double-submits with the same idempotency key into one Registry write.
- Errors are typed (`unreachable`, `timeout`, `not_found`, `http`, `malformed`) and mapped to clear messages and honest HTTP statuses (502/504/404). No fallback or fake data is ever shown as registered.
- Write timeout is 120 s by default because each create deploys a contract.

## Limitations (PoC)

- No operator authentication; operator routes are only served on `localhost` as a safety net (`src/proxy.ts`).
- Local JSON index and file store, single process; not for multiple servers.
- The local Anvil chain and Registry volume can be wiped; then old TAR IDs stop resolving (the app shows *not found*).
- The Registry's `DELETE` (archive) is a no-op in DCAP.Web, so "reseed" hides old demo entries locally instead of deleting TARs.
