import { canonicalJson } from "../integrity";
import { RegistryError, toRegistryError } from "./errors";
import { SerialQueue } from "./queue";
import { tarSchema, type Tar } from "./types";

/**
 * Typed adapter for the Compellio Registry API (DCAP.Web), v1.
 *
 * Endpoints used (all confirmed in DCAP.Web RestApi/Controllers/V1/TARController.cs
 * and the BlockJump Getting Started guide):
 *   POST {base}                         create a TAR            -> 201 TAR
 *   GET  {base}/{tarId}                 latest version          -> 200 TAR | 404
 *   GET  {base}/version/{tarId}:{n}     a specific version      -> 200 TAR | 404 | 400
 *   PUT  {base}/{tarId}                 add a new version       -> 201 TAR | 404
 * where {base} = http://localhost:8080/api/v1/TAR by default.
 *
 * Write bodies are sent as the RFC 8785 (JCS) canonical form of the payload. The running Registry
 * hashes the raw request body (confirmed by scripts/smoke.ts step 9), so sending JCS makes the
 * recorded checksum exactly SHA-256(JCS(payload)), which is what the guide says to verify against.
 */
export interface RegistryClientOptions {
  baseUrl: string;
  fetch?: typeof fetch;
  readTimeoutMs?: number;
  writeTimeoutMs?: number;
  /** Shared queue that serialises all writes. */
  queue?: SerialQueue;
}

export interface RegistryHealth {
  reachable: boolean;
  swagger: boolean;
  latencyMs?: number;
  message: string;
}

export class RegistryClient {
  readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly readTimeoutMs: number;
  private readonly writeTimeoutMs: number;
  private readonly queue: SerialQueue;

  constructor(opts: RegistryClientOptions) {
    this.baseUrl = opts.baseUrl.replace(/\/+$/, "");
    this.fetchImpl = opts.fetch ?? fetch;
    this.readTimeoutMs = opts.readTimeoutMs ?? 10_000;
    this.writeTimeoutMs = opts.writeTimeoutMs ?? 120_000;
    this.queue = opts.queue ?? new SerialQueue();
  }

  /** Number of writes queued or running. */
  get pendingWrites(): number {
    return this.queue.size;
  }

  // ---------- reads ----------

  getLatest(tarId: string): Promise<Tar> {
    return this.requestTar("GET", `/${encodeURIComponent(tarId)}`, undefined, this.readTimeoutMs);
  }

  getVersion(tarId: string, version: number): Promise<Tar> {
    if (!Number.isInteger(version) || version < 1) {
      return Promise.reject(new RegistryError("http", `Invalid version ${version}`));
    }
    return this.requestTar("GET", `/version/${encodeURIComponent(`${tarId}:${version}`)}`, undefined, this.readTimeoutMs);
  }

  /**
   * Reads every version from 1 to the latest. Reads are done one after another to keep load on
   * the local Registry low; a version that cannot be read is reported, not invented.
   */
  async getHistory(tarId: string): Promise<{ latest: Tar; versions: Array<{ version: number; tar?: Tar; error?: RegistryError }> }> {
    const latest = await this.getLatest(tarId);
    const versions: Array<{ version: number; tar?: Tar; error?: RegistryError }> = [];
    for (let v = 1; v <= latest.version; v++) {
      if (v === latest.version) {
        versions.push({ version: v, tar: latest });
        continue;
      }
      try {
        versions.push({ version: v, tar: await this.getVersion(tarId, v) });
      } catch (err) {
        versions.push({ version: v, error: toRegistryError(err) });
      }
    }
    return { latest, versions };
  }

  // ---------- writes (always serialised) ----------

  create(payload: Record<string, unknown>): Promise<Tar> {
    const body = canonicalJson(payload);
    return this.queue.run(() => this.requestTar("POST", "", body, this.writeTimeoutMs, [201, 200]));
  }

  update(tarId: string, payload: Record<string, unknown>): Promise<Tar> {
    const body = canonicalJson(payload);
    return this.queue.run(() =>
      this.requestTar("PUT", `/${encodeURIComponent(tarId)}`, body, this.writeTimeoutMs, [201, 200]),
    );
  }

  // ---------- health ----------

  /** Checks that the Registry process answers by loading its Swagger document. */
  async health(): Promise<RegistryHealth> {
    const origin = new URL(this.baseUrl).origin;
    const started = Date.now();
    try {
      const res = await this.fetchImpl(`${origin}/swagger/v1/swagger.json`, {
        signal: AbortSignal.timeout(Math.min(this.readTimeoutMs, 5000)),
        cache: "no-store",
      });
      const latencyMs = Date.now() - started;
      if (!res.ok) {
        return { reachable: true, swagger: false, latencyMs, message: `Registry answered HTTP ${res.status} for its Swagger document.` };
      }
      const doc = (await res.json()) as { paths?: Record<string, unknown> };
      const hasTar = Object.keys(doc.paths ?? {}).some((p) => p.toLowerCase().includes("/tar"));
      return {
        reachable: true,
        swagger: hasTar,
        latencyMs,
        message: hasTar ? "Registry API is up and exposes the TAR endpoints." : "Registry answered but the TAR endpoints were not found in Swagger.",
      };
    } catch (err) {
      const e = toRegistryError(err);
      return { reachable: false, swagger: false, message: e.toUserMessage() };
    }
  }

  // ---------- internals ----------

  private async requestTar(
    method: "GET" | "POST" | "PUT",
    path: string,
    body: string | undefined,
    timeoutMs: number,
    okStatuses: number[] = [200],
  ): Promise<Tar> {
    let res: Response;
    try {
      res = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method,
        headers: body ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" },
        body,
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });
    } catch (err) {
      throw toRegistryError(err);
    }

    const text = await res.text().catch(() => "");
    if (res.status === 404) throw new RegistryError("not_found", "TAR not found", { status: 404 });
    if (!okStatuses.includes(res.status)) {
      throw new RegistryError("http", `Registry ${method} failed with HTTP ${res.status}`, {
        status: res.status,
        detail: summariseErrorBody(text),
      });
    }

    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch (err) {
      throw new RegistryError("malformed", "Registry response is not JSON", { status: res.status, cause: err });
    }
    const parsed = tarSchema.safeParse(json);
    if (!parsed.success) {
      throw new RegistryError("malformed", "Registry response does not match the TAR shape", {
        status: res.status,
        detail: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
      });
    }
    return parsed.data;
  }
}

/** Extracts a short, human-readable reason from an ASP.NET error body without dumping stack traces. */
function summariseErrorBody(text: string): string | undefined {
  if (!text) return undefined;
  try {
    const j = JSON.parse(text) as { title?: string; detail?: string };
    if (j.title || j.detail) return [j.title, j.detail].filter(Boolean).join(" — ").slice(0, 300);
  } catch {
    /* not JSON */
  }
  if (/invalid string length: eth_estimateGas/i.test(text)) {
    return "Known DCAP.Web issue in images before v0.0.8: updating a TAR fails because the contract address gets a double 0x prefix. Pull the fixed Registry image (docker pull ghcr.io/compellio/dcap-web:latest, v0.0.8 or later) and restart it with npm run registry:up.";
  }
  if (/Contract deployment failed/i.test(text)) {
    return "Contract deployment failed: the Registry cannot reach the chain, or its wallet has no funds.";
  }
  const firstLine = text.split(/\r?\n/)[0] ?? "";
  return firstLine.slice(0, 300) || undefined;
}
