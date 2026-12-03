import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { canonicalJson, compareChecksums, payloadChecksum } from "../src/lib/integrity";

describe("JCS canonicalisation (RFC 8785)", () => {
  it("sorts keys and removes whitespace", () => {
    expect(canonicalJson({ b: 2, a: { d: [3, { z: 1, y: 2 }], c: "x" } })).toBe('{"a":{"c":"x","d":[3,{"y":2,"z":1}]},"b":2}');
  });

  it("matches the RFC 8785 §3.2.2 number/string sample", () => {
    const input = JSON.parse(
      '{"numbers":[333333333.33333329,1E30,4.50,2e-3,0.000000000000000000000000001],"string":"\\u20ac$\\u000F\\u000aA\'\\u0042\\u0022\\u005c\\\\\\"\\/","literals":[null,true,false]}',
    );
    expect(canonicalJson(input)).toBe(
      '{"literals":[null,true,false],"numbers":[333333333.3333333,1e+30,4.5,0.002,1e-27],"string":"€$\\u000f\\nA\'B\\"\\\\\\\\\\"/"}',
    );
  });

  it("is independent of key order", async () => {
    const a = await payloadChecksum({ x: 1, y: [1, 2], z: { b: true, a: null } });
    const b = await payloadChecksum({ z: { a: null, b: true }, y: [1, 2], x: 1 });
    expect(a).toBe(b);
  });
});

describe("payloadChecksum = SHA-256(JCS(payload))", () => {
  it("equals Node's SHA-256 of the canonical UTF-8 bytes", async () => {
    const payload = { name: "Ünïcödé laptop ✓", grade: "A", n: 3 };
    const expected = createHash("sha256").update(canonicalJson(payload), "utf8").digest("hex");
    expect(await payloadChecksum(payload)).toBe(expected);
  });
});

describe("compareChecksums", () => {
  const h = "a".repeat(64);
  it("MATCH ignores 0x prefix and case", () => {
    expect(compareChecksums(h, `0x${h.toUpperCase()}`)).toBe("MATCH");
  });
  it("MISMATCH when one hex digit differs", () => {
    expect(compareChecksums(h, `0x${"a".repeat(63)}b`)).toBe("MISMATCH");
  });
  it("UNAVAILABLE when a value is missing or malformed — never a pass", () => {
    expect(compareChecksums(h, undefined)).toBe("UNAVAILABLE");
    expect(compareChecksums(null, h)).toBe("UNAVAILABLE");
    expect(compareChecksums(h, "0x1234")).toBe("UNAVAILABLE");
  });
  it("detects a tampered payload", async () => {
    const original = { grade: "B", battery: 81 };
    const recorded = `0x${(await payloadChecksum(original)).toUpperCase()}`;
    expect(compareChecksums(await payloadChecksum(original), recorded)).toBe("MATCH");
    expect(compareChecksums(await payloadChecksum({ ...original, grade: "A" }), recorded)).toBe("MISMATCH");
  });
});
