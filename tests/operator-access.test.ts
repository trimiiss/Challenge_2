import { describe, expect, it } from "vitest";
import { operatorDecision, safeEqual } from "../src/lib/operator-access";

describe("operator access", () => {
  it("without a token, allows only localhost hosts", () => {
    expect(operatorDecision({ host: "localhost:3000" }, {})).toBe("allow");
    expect(operatorDecision({ host: "127.0.0.1" }, {})).toBe("allow");
    expect(operatorDecision({ host: "192.168.1.20:3000" }, {})).toBe("deny_host");
    expect(operatorDecision({ host: null }, {})).toBe("deny_host");
  });

  it("with a token, a forged Host: localhost is NOT enough", () => {
    const env = { OPERATOR_TOKEN: "s3cret-token" };
    expect(operatorDecision({ host: "localhost" }, env)).toBe("deny_token");
    expect(operatorDecision({ host: "localhost", cookieToken: "wrong" }, env)).toBe("deny_token");
  });

  it("with a token, accepts it once in the URL (sets cookie) and then from the cookie", () => {
    const env = { OPERATOR_TOKEN: "s3cret-token" };
    expect(operatorDecision({ host: "192.168.1.20", queryToken: "s3cret-token" }, env)).toBe("allow_and_set_cookie");
    expect(operatorDecision({ host: "192.168.1.20", cookieToken: "s3cret-token" }, env)).toBe("allow");
  });

  it("ALLOW_REMOTE_OPERATOR=true disables the checks", () => {
    expect(operatorDecision({ host: "evil.example" }, { ALLOW_REMOTE_OPERATOR: "true" })).toBe("allow");
  });

  it("safeEqual compares exactly", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
    expect(safeEqual("", "a")).toBe(false);
  });
});
