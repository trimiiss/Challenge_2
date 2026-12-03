import { describe, expect, it, vi } from "vitest";
import { RegistryClient } from "../src/lib/registry/client";
import { InFlightDeduper, SerialQueue } from "../src/lib/registry/queue";
import { payloadChecksum } from "../src/lib/integrity";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("SerialQueue", () => {
  it("never runs two tasks at the same time, and keeps FIFO order", async () => {
    const q = new SerialQueue();
    let running = 0;
    let maxRunning = 0;
    const order: number[] = [];
    const tasks = [30, 5, 15, 1].map((ms, i) =>
      q.run(async () => {
        running++;
        maxRunning = Math.max(maxRunning, running);
        await sleep(ms);
        order.push(i);
        running--;
        return i;
      }),
    );
    expect(await Promise.all(tasks)).toEqual([0, 1, 2, 3]);
    expect(maxRunning).toBe(1);
    expect(order).toEqual([0, 1, 2, 3]);
  });

  it("continues after a failed task", async () => {
    const q = new SerialQueue();
    const a = q.run(async () => {
      throw new Error("boom");
    });
    const b = q.run(async () => "ok");
    await expect(a).rejects.toThrow("boom");
    await expect(b).resolves.toBe("ok");
    expect(q.size).toBe(0);
  });
});

describe("RegistryClient write serialisation", () => {
  it("sends concurrent create/update calls to the Registry one at a time", async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await sleep(10);
      inFlight--;
      const data = JSON.parse(String(init.body)) as Record<string, unknown>;
      return new Response(
        JSON.stringify({ id: "urn:tar:eip155.31337:" + "1".repeat(40), data, checksum: "0x" + (await payloadChecksum(data)), version: 1 }),
        { status: 201 },
      );
    });
    const c = new RegistryClient({ baseUrl: "http://x/api/v1/TAR", fetch: fetchMock as unknown as typeof fetch });
    await Promise.all([c.create({ n: 1 }), c.create({ n: 2 }), c.update("urn:tar:eip155.31337:" + "1".repeat(40), { n: 3 }), c.create({ n: 4 })]);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(maxInFlight).toBe(1);
  });
});

describe("InFlightDeduper", () => {
  it("collapses duplicate submissions with the same key into one write", async () => {
    const d = new InFlightDeduper();
    const task = vi.fn(async () => {
      await sleep(10);
      return "tar";
    });
    const [a, b] = await Promise.all([d.run("k1", task), d.run("k1", task)]);
    expect(a).toBe("tar");
    expect(b).toBe("tar");
    expect(task).toHaveBeenCalledTimes(1);
    // A later retry with the same key returns the earlier result instead of writing again.
    expect(await d.run("k1", task)).toBe("tar");
    expect(task).toHaveBeenCalledTimes(1);
  });

  it("allows a retry after a failure", async () => {
    const d = new InFlightDeduper();
    let n = 0;
    const task = async () => {
      n++;
      if (n === 1) throw new Error("registry down");
      return "ok";
    };
    await expect(d.run("k", task)).rejects.toThrow();
    await sleep(0);
    await expect(d.run("k", task)).resolves.toBe("ok");
  });
});
