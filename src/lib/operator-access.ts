/**
 * Decides whether a request may reach the operator workspace / write APIs.
 *
 * - If OPERATOR_TOKEN is set, a request needs the token: either once in the URL
 *   (?operator_token=…, which the proxy turns into an HttpOnly cookie) or in that cookie.
 *   This is what to use whenever the app listens on the network (e.g. `-H 0.0.0.0` for the phone demo),
 *   because the Host header alone can be forged by anyone on the same Wi-Fi.
 * - If OPERATOR_TOKEN is not set, only requests whose Host is localhost are allowed (the old safety net).
 * - ALLOW_REMOTE_OPERATOR=true disables both checks (not recommended).
 *
 * Kept free of Next.js imports so it can be unit-tested.
 */
export const OPERATOR_COOKIE = "reloop_operator";
export const OPERATOR_QUERY = "operator_token";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export type OperatorDecision = "allow" | "allow_and_set_cookie" | "deny_token" | "deny_host";

export interface OperatorRequest {
  host: string | null;
  cookieToken?: string | null;
  queryToken?: string | null;
}

export interface OperatorEnv {
  OPERATOR_TOKEN?: string;
  ALLOW_REMOTE_OPERATOR?: string;
}

/** Constant-time string comparison (avoids leaking the token through timing). */
export function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export function operatorDecision(req: OperatorRequest, env: OperatorEnv): OperatorDecision {
  if (env.ALLOW_REMOTE_OPERATOR === "true") return "allow";
  const token = env.OPERATOR_TOKEN?.trim();
  if (token) {
    if (req.queryToken && safeEqual(req.queryToken, token)) return "allow_and_set_cookie";
    if (req.cookieToken && safeEqual(req.cookieToken, token)) return "allow";
    return "deny_token";
  }
  const host = (req.host ?? "").replace(/:\d+$/, "").toLowerCase();
  return LOCAL_HOSTS.has(host) ? "allow" : "deny_host";
}
