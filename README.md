# ReLoop Passport

**Digital Product Passports for refurbished laptops, registered on the Compellio Registry API.**
Proof of concept for the BlockJump Open Innovation Challenge 2: *"Product passports buyers can trust."*

A refurbisher records a laptop's identity, components, inspections, repairs, replaced parts, warranty and evidence files. Each passport is registered as a **TAR** (Tokenised Asset Record) on the Compellio Registry, and every update becomes a new Registry version. Buyers scan a QR code and see what is known, which evidence backs it, what changed over time, and what has **not** been verified. Each page recomputes `SHA-256(JCS(data))` and compares it with the Registry checksum and with the checksum stored in the passport's smart contract.

> ⚠️ All products, organisations and documents in this demo are **fictional**. ReLoop Passport is not a certification scheme and makes no claim of legal or regulatory compliance. A matching checksum shows a record was not changed. It does not show the record is true.

---

## Contents

- [Quick start](#quick-start)
- [Prerequisites](#prerequisites)
- [1. Start the Compellio Registry](#1-start-the-compellio-registry)
- [2. Run the app](#2-run-the-app)
- [3. Load the demo passports](#3-load-the-demo-passports)
- [Tests, lint, build, smoke test](#tests-lint-build-smoke-test)
- [Two-minute demo path](#two-minute-demo-path)
- [Testing the QR on a phone](#testing-the-qr-on-a-phone)
- [Environment variables](#environment-variables)
- [Registry update bug (fixed in v0.0.8)](#registry-update-bug-fixed-in-v008)
- [How it works](#how-it-works)
- [Known limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)
- [Project docs](#project-docs)

## Quick start

```bash
npm install
cp .env.example .env.local          # defaults work for the local setup
npm run registry:up                 # Docker: Compellio Registry (:8080) + local chain (:8545)
npm run smoke                       # proves create → read → update → history → verify on the real Registry
npm run dev                         # http://localhost:3000
# open http://localhost:3000/workspace → "Load demo passports"
```

## Prerequisites

- **Node.js 22+** (tested with 24.15) and npm
- **Docker Desktop** running (the Registry and the local chain run in containers). On Windows, run the commands in Git Bash or PowerShell.
- Ports **3000** (app), **8080** (Registry API) and **8545** (local chain) free. The optional block explorer uses **5100**.

## 1. Start the Compellio Registry

`registry/docker-compose.yml` is the official compose file from [compellio/DCAP.Web](https://github.com/compellio/DCAP.Web/blob/main/docker-compose.yml) with these changes:

- the API is published on **8080**, as in the BlockJump Getting Started guide (the official file uses 6060);
- the Otterscan explorer is optional;
- chain settings can be overridden from `registry/.env`;
- the Registry image is pinned to the official **`ghcr.io/compellio/dcap-web:v0.0.9`** (v0.0.8 fixed TAR updates; v0.0.9 is multi-arch, linux/amd64 and linux/arm64). Set `DCAP_IMAGE` to use another tag.

```bash
npm run registry:pull          # pull the official Registry image (v0.0.9) and the chain image
npm run registry:up            # start the Registry (:8080) + local chain (:8545)
npm run registry:explorer      # optional: local block explorer on http://localhost:5100
```

If you ran an older image before, pull again (`npm run registry:pull` or `docker pull ghcr.io/compellio/dcap-web:latest`) and rerun `npm run registry:up`; Docker recreates the container on the new image and keeps the data volumes.

Check that it is up:

- Swagger UI: <http://localhost:8080/swagger>
- `curl http://localhost:8080/swagger/v1/swagger.json`

The local chain is [Anvil](https://book.getfoundry.sh/anvil/) with pre-funded accounts. The private key in the compose file is the **publicly known** Anvil account #0. It is only for this throw-away local chain: never use it on a testnet or mainnet.

Stop with `npm run registry:down`. Add `-v` to the underlying `docker compose down` only if you want to wipe the chain and Registry data, which makes old TAR IDs unresolvable.

## 2. Run the app

```bash
npm install
cp .env.example .env.local
npm run dev                    # development, http://localhost:3000
# or
npm run build && npm start     # production build
```

- Operator workspace: <http://localhost:3000/workspace>. Only served on `localhost`; see [limitations](#known-limitations).
- Public passport pages: `http://localhost:3000/passport/<chainId>/<contractAddress>`. These are the URLs in the QR codes.

The header shows **Registry connected / offline**. **Check connection** loads the Registry's Swagger document and pings the chain RPC.

## 3. Load the demo passports

In the workspace, click **Load demo passports**, or run `npm run seed` while `npm run dev` is running. This registers three fictional laptops **one at a time** (5 Registry writes, about 30–60 s):

| Passport | Shows |
|---|---|
| Norda Book 14 G3 | **Complete**: every inspection, repair and check has a public evidence file → *Verified by checksum* |
| Vela ProBook 15 | **Missing evidence**: repairs and a part swap without records, warranty without end date, private supplier declaration |
| Arkis Slim 13 | **Version history**: v1 intake (grade C) → v2 repaired (grade B, warranty) → v3 resold |

**Reseed demo data** registers a fresh set and hides the old *demo* entries from the list. Passports you created yourself are never touched. Old TARs stay in the Registry because TARs cannot be deleted.

## Tests, lint, build, smoke test

```bash
npm test            # unit tests (vitest) — mocked fetch only, no Registry needed
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
npm run build       # production build
npm run smoke       # END-TO-END against the real local Registry + chain (no mocks)
```

`npm run smoke` creates throw-away TARs and checks, in order:

1. the Registry is reachable;
2. POST returns a TAR with version 1;
3. `SHA-256(JCS(data))` equals the Registry checksum;
4. GET latest works;
5. PUT returns version 2;
6. version 1 is still readable;
7. the smart contract's `getChecksum(0/1)` match;
8. an edited payload gives a MISMATCH;
9. unknown IDs and an unreachable Registry give clean errors.

It also prints how the running Registry hashes a non-canonical body (informational).

Unit tests cover:

- operator access (forged `Host: localhost` is refused when `OPERATOR_TOKEN` is set);
- payload validation (including the rule that private notes never reach the payload);
- Registry adapter parsing and error mapping;
- URL encoding of TAR IDs;
- serialised writes (never more than one in flight);
- duplicate-submission collapsing;
- checksum MATCH / MISMATCH / UNAVAILABLE, including the RFC 8785 sample;
- trust labels and gap detection;
- version diffs.

A manual end-to-end checklist is in [docs/acceptance-checklist.md](docs/acceptance-checklist.md).

## Two-minute demo path

1. `npm run registry:up` → `npm run dev` → <http://localhost:3000/workspace> → **Load demo passports**.
2. **New passport** → fill in → **Register passport**. The detail page then shows the TAR ID, v1, the checksum, a MATCH result and the QR code.
3. **Public page ↗**: the life story with evidence labels, components, warranty, recycling guidance.
4. **Can I trust this record?**: Registry MATCH and on-chain MATCH. Open **Check it yourself** and change one character to get MISMATCH.
5. Open **Vela ProBook 15** to see the *Missing* labels.
6. **Arkis Slim 13** → version history v3/v2/v1 with change lists → **View v1 ↗**.
7. On any passport, click **Update → vN+1** to change a field and save. A new Registry version appears, and the old one stays viewable.

The full timed script with narration and a backup plan is in [docs/demo-script.md](docs/demo-script.md).

## Testing the QR on a phone

QR codes encode `PUBLIC_BASE_URL` + `/passport/<chainId>/<address>`. With the default `http://localhost:3000`, a QR opens **only on the same computer**. A phone cannot reach your laptop's `localhost`. To test with a phone on the same Wi-Fi:

1. Find your computer's LAN IP (`ipconfig` on Windows, for example `192.168.1.20`).
2. In `.env.local`, set `PUBLIC_BASE_URL=http://192.168.1.20:3000`.
3. Also set `OPERATOR_TOKEN=<long random string>` (the Host check alone can be forged from the Wi-Fi) and `PUBLIC_CHAIN_RPC_URL=http://192.168.1.20:8545` so the phone can read the chain itself.
4. Start with `npm run dev -- -H 0.0.0.0`, or `npm start -- -H 0.0.0.0` after a build, and allow Node through the firewall if asked.
5. Scan the QR. The public passport page works from the phone. The workspace needs `/workspace?operator_token=…`.

For a demo from anywhere you need a public HTTPS host for the app (and a reachable Registry). That is not set up in this PoC.

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `COMPELLIO_REGISTRY_BASE_URL` | `http://localhost:8080/api/v1/TAR` | TAR resource of the Registry API |
| `CHAIN_RPC_URL` | `http://localhost:8545` | Read-only JSON-RPC for the on-chain checksum check. Empty = disabled (shows UNAVAILABLE) |
| `PUBLIC_BASE_URL` | `http://localhost:3000` | Origin encoded in QR codes and share links |
| `PUBLIC_CHAIN_RPC_URL` | `CHAIN_RPC_URL` | RPC the **visitor's browser** uses to read the smart contract itself for *Check it yourself*. Must be reachable from the visitor's device |
| `OPERATOR_TOKEN` | unset | When set, the workspace and operator APIs need this token (open `/workspace?operator_token=…` once; an HttpOnly cookie keeps it 12 h). **Set it whenever the app listens on the network.** |
| `RELOOP_DATA_DIR` | `.data` | Local index and evidence files (git-ignored) |
| `REGISTRY_READ_TIMEOUT_MS` / `REGISTRY_WRITE_TIMEOUT_MS` | `10000` / `120000` | Timeouts |
| `ALLOW_REMOTE_OPERATOR` | unset | `true` disables all operator checks. Do not use on a shared network; use `OPERATOR_TOKEN` instead. |

Registry/chain settings for a live testnet go in `registry/.env` (git-ignored): `DCAP_PRIVATE_KEY`, `DCAP_BLOCKCHAIN_URL`, `DCAP_BLOCKCHAIN_ID`. See [Live testnet (optional)](#live-testnet-optional).

## Registry update bug (fixed in v0.0.8)

While integrating, we found that **`PUT /api/v1/TAR/{id}` returned HTTP 500 on the official image available at the time** (`ghcr.io/compellio/dcap-web:latest`, digest `sha256:2ee35cf7…`, built 2026-10-08), so new versions could not be created.

The failure:

```
Nethereum.JsonRpc.Client.RpcResponseException: invalid string length: eth_estimateGas
```

The cause: the Registry creates TAR IDs as `urn:tar:eip155.31337:0x5fbd…`, so the contract address already has `0x`. On update, `RestApi/Models/V1/TAR.cs` sets `contract.ContractAddress = "0x" + <last id segment>`, which produces `0x0x5fbd…`.

**Status: fixed upstream.** Compellio released the fix in **dcap-web v0.0.8** (announced to BlockJump participants on 2026-12-02). This repository now runs the official image `v0.0.9` (digest `sha256:669f9fee…`, built 2026-12-01), and `npm run smoke` passes create → read → update → history → on-chain checks on it.

Until the fix was released, the PoC used [`registry/patch/Dockerfile`](registry/patch/Dockerfile), which builds DCAP.Web from the official repository at commit `bd26551` and changes only that line. It is kept for reference (`npm run registry:up:patched`) and is no longer needed. If an update fails with *double 0x prefix*, you are on an image older than v0.0.8: pull the new image.

## How it works

- **Payload**: `src/lib/passport/schema.ts`. JSON registered as the TAR `data`. Everything in it is public.
- **TAR Profiles**: `src/lib/services/profile.ts`. Follows the DCAP.Web README's *Data initialization*, as the BlockJump guide asks. The root profile asset schema is registered first (verbatim from the README). The ReLoop asset profile then points to it in its `@context`. Each passport's `@context` is the profile's TAR ID.
- **Registry adapter**: `src/lib/registry/client.ts`. Typed and zod-validated. Bodies are sent as **JCS canonical JSON**. All writes go through one serial queue, and double submits are collapsed by idempotency key.
- **Verification**: `src/lib/services/verification.ts` and `src/lib/chain.ts`. Registry checksum and on-chain `getChecksum(version−1)` are compared with `SHA-256(JCS(data))`.
- **Independent check in the browser**: `src/components/TamperTest.tsx`. The visitor's browser hashes the data itself and reads `getChecksum(version−1)` from the smart contract over `PUBLIC_CHAIN_RPC_URL`, not through the ReLoop server. If the server served altered data, this shows MISMATCH.
- **Trust labels**: `src/lib/passport/status.ts`. *Verified by checksum* · *Evidence attached — not independently verified* · *Declared by operator* · *Missing* · *Expired* · *File does not match registered hash*.
- **Local index**: `.data/index.json`. Passport number → TAR ID, plus private notes. Never shown as current Registry data.

Details and a diagram are in [docs/architecture.md](docs/architecture.md).

### Live testnet (optional)

The local chain is enough for the PoC. To try Etherlink Shadownet as in the guide:

1. Create a **new** wallet and fund it from the faucet.
2. Create `registry/.env` with:

   ```
   DCAP_PRIVATE_KEY=0x…
   DCAP_BLOCKCHAIN_URL=https://node.shadownet.etherlink.com
   DCAP_BLOCKCHAIN_ID=127823
   ```

3. In `.env.local`, set `CHAIN_RPC_URL=https://node.shadownet.etherlink.com`. `npm run smoke` does not read `.env.local`, so pass it in the shell: `CHAIN_RPC_URL=https://node.shadownet.etherlink.com npm run smoke` (PowerShell: `$env:CHAIN_RPC_URL="https://node.shadownet.etherlink.com"; npm run smoke`). Otherwise the on-chain checks fail with *Configured chain is 31337, but this TAR lives on chain 127823*.
4. Run `npm run registry:up`, then reseed (`npm run seed -- --replace`). Passports created on the local chain show *not found* on Etherlink.

Tested on 2026-12-05 with dcap-web v0.0.9. In `npm run smoke`, create, read, update, history, on-chain `getChecksum` and tamper detection all passed. The demo seed registered 3 passports, and their on-chain checksums match the Registry's.

Demo passports registered on Etherlink Shadownet (2026-12-05). Each contract's on-chain checksum matches its Registry checksum:

| Passport | Shows | TAR ID |
|---|---|---|
| RLP-2026-0009 | Complete passport | [`urn:tar:eip155.127823:0x28aa5d6f792c8dca62ac50d069b729b955e565c0`](https://shadownet.explorer.etherlink.com/address/0x28aa5d6f792c8dca62ac50d069b729b955e565c0) |
| RLP-2026-0010 | Missing evidence | [`urn:tar:eip155.127823:0x6ca1cf51fea371d3ea373732f02257f1ed1ef425`](https://shadownet.explorer.etherlink.com/address/0x6ca1cf51fea371d3ea373732f02257f1ed1ef425) |
| RLP-2026-0011 | Version history (3 versions) | [`urn:tar:eip155.127823:0x4d81f8e639db7638aa47819b5465036a61da2fb8`](https://shadownet.explorer.etherlink.com/address/0x4d81f8e639db7638aa47819b5465036a61da2fb8) |

The contracts and their checksums are public on the explorer. The passport JSON lives in the Registry, so the public passport pages (`/passport/127823/<address>`) only open while the ReLoop app and its Registry are running.

What to expect on Shadownet:

- **Cost.** A create deploys a contract for about 0.038 XTZ. An update costs about 0.001 XTZ. A full reseed costs about 0.12 XTZ.
- **Speed.** A create takes about 5–10 s.
- **Intermittent create failures.** The Registry sometimes returns HTTP 500 *Contract deployment failed* (inner `NullReferenceException`) even though the deploy succeeded on-chain. The wallet still had funds when this happened. Retry the create. Each failed attempt leaves an unused contract and costs one deploy fee. The cause is not confirmed. It may be the Registry reading the new contract before the public RPC returns it.
- The last smoke step (an informational checksum probe that does one extra create) can hit this failure. All checks before it still count.

## Known limitations

- **No operator accounts.** Operator pages and APIs need `OPERATOR_TOKEN` when it is set; without it they are served only when the Host is `localhost`/`127.0.0.1`, which is a safety net, not access control. A pilot needs real logins.
- **Local, single-process storage** (JSON index and file store). Fine for a demo, not for several servers.
- **Registry**: needs dcap-web v0.0.8 or later for updates (pinned to v0.0.9). The local chain and Registry volumes can be wiped, after which old TAR IDs show *not found*. DCAP.Web's `DELETE` is a no-op, so TARs are never deleted.
- **Trust model**: checksums prove integrity, not truth. Evidence is not reviewed by any independent party. Labels say so.
- **QR on localhost** works only on the same machine (see [Testing the QR on a phone](#testing-the-qr-on-a-phone)).
- Not mapped to the EU ESPR / DPP data requirements. This would need a proper standards and legal review.
- The final report is [ReLoop_Passport_PoC_Report_Bledi_Rexha.pdf](ReLoop_Passport_PoC_Report_Bledi_Rexha.pdf) (Word source alongside) and the demo video is [docs/ReLoop_Passport_Demo.mp4](docs/ReLoop_Passport_Demo.mp4).

## Troubleshooting

| Symptom | Fix |
|---|---|
| Header shows **Registry offline** | Start Docker Desktop, then `npm run registry:up`. The first start can take a minute. Check <http://localhost:8080/swagger>. |
| `docker compose up` seems to hang | Make sure only one compose command runs at a time. Check `docker ps`. Restart Docker Desktop if needed. |
| Create fails: *Contract deployment failed* | The Registry cannot reach the chain or the wallet has no funds. Check that the `ethereum` container is running (`docker ps`). On Etherlink, if the wallet has funds, retry: see [Live testnet](#live-testnet-optional). |
| Update fails: *double 0x prefix* | Your Registry image is older than v0.0.8. Run `npm run registry:pull`, then `npm run registry:up`. |
| Old passports show *not found* | The chain/Registry volumes were wiped. Click **Reseed demo data**. |
| On-chain check shows UNAVAILABLE | `CHAIN_RPC_URL` is empty, unreachable, or points to a different chain than the TAR. |
| *Bind for 0.0.0.0:8545 failed: port is already allocated* (or Create fails with *Contract deployment failed*) | Another local chain uses 8545, so the `ethereum` container has no network. Either stop the other chain, or run `CHAIN_HOST_PORT=18545 npm run registry:up` (PowerShell: `$env:CHAIN_HOST_PORT=18545; npm run registry:up`) and set `CHAIN_RPC_URL=http://localhost:18545` in `.env.local`. The Registry reaches the chain inside Docker, so only the host port changes. |
| Port 8080 already in use | Stop the other service, or change the port mapping in `registry/docker-compose.yml` and `COMPELLIO_REGISTRY_BASE_URL`. |
| `npm test` fails in every file with *Cannot read properties of undefined (reading 'config')* | On Windows, the terminal's working directory has a lowercase drive letter (`c:\…`), so Vitest loads itself twice. Open the terminal at `C:\…` (for example `cd C:\path\to\ReLoop-Passport`) and run it again. |
| Workspace returns 403 | You opened it via a LAN IP. Use `http://localhost:3000/workspace`. |

## Project docs

- [docs/architecture.md](docs/architecture.md): architecture, request flows, data ownership, trust model
- [docs/adoption-plan.md](docs/adoption-plan.md): first users, market evidence, outreach, pilots, pricing, metrics, timeline (cited)
- [docs/outreach-kit.md](docs/outreach-kit.md): target list, first message, discovery questions and letter-of-intent template
- [docs/demo-script.md](docs/demo-script.md): timed two-minute demo
- [ReLoop_Passport_PoC_Report_Bledi_Rexha.pdf](ReLoop_Passport_PoC_Report_Bledi_Rexha.pdf): final PoC report in Compellio's template
- [docs/acceptance-checklist.md](docs/acceptance-checklist.md): tests mapped to the challenge criteria
