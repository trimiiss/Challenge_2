/**
 * Unit tests for the Registry adapter. These use a MOCK fetch and never touch a real Registry.
 * The real integration is exercised by `npm run smoke` against the local Compellio Registry.
 */
import { describe, expect, it, vi } from "vitest";
import { canonicalJson, payloadChecksum } from "../src/lib/integrity";
import { RegistryClient } from "../src/lib/registry/client";
import { RegistryError } from "../src/lib/registry/errors";
import { parseTarId, tarIdFrom } from "../src/lib/registry/types";

const BASE = "http://registry.test/api/v1/TAR";
const ID = "urn:tar:eip155.31337:5fbdb2315678afecb367f032d93f642f64180aa3";

async function tarFor(data: Record<string, unknown>, version = 1) {
  return { id: ID, receipt: "a781c353-de57-4171-85ca-5afd51ad610f", data, checksum: `0x${(await payloadChecksum(data)).toUpperCase()}`, version, _sdHashes: null };
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("RegistryClient requests", () => {
  it("POSTs the JCS form of the payload and parses the 201 TAR", async () => {
    const payload = { z: 1, a: "x" };
    const fetchMock = vi.fn(async () => jsonResponse(await tarFor(payload), 201));
    const c = new RegistryClient({ baseUrl: BASE, fetch: fetchMock as unknown as typeof fetch });
    const tar = await c.create(payload);
    expect(tar.id).toBe(ID);
    expect(tar.version).toBe(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(BASE);
    expect(init.method).toBe("POST");
    expect(init.body).toBe(canonicalJson(payload));
    expect(init.body).toBe('{"a":"x","z":1}');
  });

  it("URL-encodes TAR ids for latest, version and PUT", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(await tarFor({ a: 1 }, 2), 201));
    const c = new RegistryClient({ baseUrl: BASE, fetch: fetchMock as unknown as typeof fetch });
    await c.getLatest(ID).catch(() => undefined);
    await c.getVersion(ID, 1).catch(() => undefined);
    await c.update(ID, { a: 1 });
    const urls = fetchMock.mock.calls.map((call) => (call as unknown as [string])[0]);
    expect(urls[0]).toBe(`${BASE}/${encodeURIComponent(ID)}`);
    expect(urls[1]).toBe(`${BASE}/version/${encodeURIComponent(`${ID}:1`)}`);
    expect(urls[2]).toBe(`${BASE}/${encodeURIComponent(ID)}`);
    expect((fetchMock.mock.calls[2] as unknown as [string, RequestInit])[1].method).toBe("PUT");
  });

  it("maps 404 to not_found", async () => {
    const c = new RegistryClient({ baseUrl: BASE, fetch: (async () => new Response("", { status: 404 })) as typeof fetch });
    await expect(c.getLatest(ID)).rejects.toMatchObject({ kind: "not_found" });
  });

  it("maps 500 to an http error with a readable detail", async () => {
    const c = new RegistryClient({
      baseUrl: BASE,
      fetch: (async () => new Response("System.Exception: Contract deployment failed, please check ...\n   at stack", { status: 500 })) as typeof fetch,
    });
    const err = (await c.create({ a: 1 }).catch((e) => e)) as RegistryError;
    expect(err).toBeInstanceOf(RegistryError);
    expect(err.kind).toBe("http");
    expect(err.status).toBe(500);
    expect(err.toUserMessage()).toMatch(/cannot reach the chain|no funds/);
  });

  it("explains the known DCAP.Web update bug instead of a raw 500", async () => {
    const c = new RegistryClient({
      baseUrl: BASE,
      fetch: (async () => new Response("Nethereum.JsonRpc.Client.RpcResponseException: invalid string length: eth_estimateGas\n at ...", { status: 500 })) as typeof fetch,
    });
    const err = (await c.update(ID, { a: 1 }).catch((e) => e)) as RegistryError;
    expect(err.toUserMessage()).toMatch(/double 0x prefix/);
  });

  it("rejects malformed responses instead of trusting them", async () => {
    const bad = [
      { id: "not-a-tar", data: {}, checksum: "0x" + "a".repeat(64), version: 1 },
      { id: ID, data: {}, checksum: "nope", version: 1 },
      { id: ID, data: {}, checksum: "0x" + "a".repeat(64), version: 0 },
      { id: ID, checksum: "0x" + "a".repeat(64), version: 1 },
    ];
    for (const body of bad) {
      const c = new RegistryClient({ baseUrl: BASE, fetch: (async () => jsonResponse(body)) as typeof fetch });
      await expect(c.getLatest(ID)).rejects.toMatchObject({ kind: "malformed" });
    }
    const c = new RegistryClient({ baseUrl: BASE, fetch: (async () => new Response("<html>oops</html>", { status: 200 })) as typeof fetch });
    await expect(c.getLatest(ID)).rejects.toMatchObject({ kind: "malformed" });
  });

  it("maps network failures to unreachable and aborts to timeout", async () => {
    const c1 = new RegistryClient({
      baseUrl: BASE,
      fetch: (async () => {
        throw new TypeError("fetch failed");
      }) as typeof fetch,
    });
    await expect(c1.getLatest(ID)).rejects.toMatchObject({ kind: "unreachable" });
    const c2 = new RegistryClient({
      baseUrl: BASE,
      fetch: (async () => {
        throw new DOMException("The operation timed out.", "TimeoutError");
      }) as typeof fetch,
    });
    await expect(c2.getLatest(ID)).rejects.toMatchObject({ kind: "timeout" });
  });

  it("does not treat a 200 to POST as anything but the parsed TAR, and rejects unexpected statuses", async () => {
    const c = new RegistryClient({ baseUrl: BASE, fetch: (async () => jsonResponse({}, 202)) as typeof fetch });
    await expect(c.create({ a: 1 })).rejects.toMatchObject({ kind: "http", status: 202 });
  });

  it("reads history version by version and reports unreadable versions", async () => {
    const v3 = await tarFor({ step: 3 }, 3);
    const v1 = await tarFor({ step: 1 }, 1);
    const fetchMock = vi.fn(async (url: string) => {
      if (url.endsWith(encodeURIComponent(ID))) return jsonResponse(v3);
      if (url.includes(encodeURIComponent(`${ID}:1`))) return jsonResponse(v1);
      return new Response("", { status: 404 });
    });
    const c = new RegistryClient({ baseUrl: BASE, fetch: fetchMock as unknown as typeof fetch });
    const h = await c.getHistory(ID);
    expect(h.latest.version).toBe(3);
    expect(h.versions.map((v) => v.version)).toEqual([1, 2, 3]);
    expect(h.versions[0].tar?.data).toEqual({ step: 1 });
    expect(h.versions[1].error?.kind).toBe("not_found");
    expect(h.versions[2].tar?.version).toBe(3);
  });
});

describe("TAR id helpers", () => {
  it("parses the Registry URN format, with and without 0x", () => {
    expect(parseTarId(ID)).toEqual({ urn: ID, chainId: 31337, address: "0x5fbdb2315678afecb367f032d93f642f64180aa3", urnAddress: "5fbdb2315678afecb367f032d93f642f64180aa3" });
    const live = "urn:tar:eip155.31337:0x5fbdb2315678afecb367f032d93f642f64180aa3";
    expect(parseTarId(live)?.urnAddress).toBe("0x5fbdb2315678afecb367f032d93f642f64180aa3");
    expect(parseTarId("urn:tar:eip155.128123:073d7a18417bc1feb1c88a342f7e26e6a62745ec")?.chainId).toBe(128123);
    expect(parseTarId("urn:tar:foo")).toBeNull();
  });
  it("round-trips public route params to the exact URN", () => {
    for (const id of [ID, "urn:tar:eip155.31337:0x5fbdb2315678afecb367f032d93f642f64180aa3"]) {
      const p = parseTarId(id)!;
      expect(tarIdFrom(p.chainId, p.urnAddress)).toBe(id);
    }
  });
});
