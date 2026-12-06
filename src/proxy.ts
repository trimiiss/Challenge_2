import { NextResponse, type NextRequest } from "next/server";
import { OPERATOR_COOKIE, OPERATOR_QUERY, operatorDecision } from "./lib/operator-access";

/**
 * The operator workspace and write APIs have no user accounts in this proof of concept.
 * Access is gated by src/lib/operator-access.ts:
 *   - OPERATOR_TOKEN set   → the token is required (once via ?operator_token=…, then an HttpOnly cookie);
 *   - OPERATOR_TOKEN unset → only Host=localhost is served. The Host header can be forged, so set
 *     OPERATOR_TOKEN whenever the app listens on the network (e.g. the phone demo with -H 0.0.0.0).
 * A real pilot needs proper operator login (see README "Known limitations").
 */
export function proxy(request: NextRequest) {
  const decision = operatorDecision(
    {
      host: request.headers.get("host"),
      cookieToken: request.cookies.get(OPERATOR_COOKIE)?.value,
      queryToken: request.nextUrl.searchParams.get(OPERATOR_QUERY),
    },
    { OPERATOR_TOKEN: process.env.OPERATOR_TOKEN, ALLOW_REMOTE_OPERATOR: process.env.ALLOW_REMOTE_OPERATOR },
  );

  if (decision === "allow") return NextResponse.next();

  if (decision === "allow_and_set_cookie") {
    // Remove the token from the address bar, then remember it in an HttpOnly cookie.
    const clean = request.nextUrl.clone();
    clean.searchParams.delete(OPERATOR_QUERY);
    const res = NextResponse.redirect(clean);
    res.cookies.set(OPERATOR_COOKIE, request.nextUrl.searchParams.get(OPERATOR_QUERY) ?? "", {
      httpOnly: true,
      sameSite: "strict",
      secure: request.nextUrl.protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return res;
  }

  const message =
    decision === "deny_token"
      ? "Operator access needs the operator token. Open /workspace?operator_token=<your OPERATOR_TOKEN> once on this device."
      : "The operator workspace is only available on localhost in this demo. Public passport pages are under /passport/…";

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: { kind: "forbidden", message } }, { status: 403 });
  }
  return new NextResponse(message, { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export const config = {
  matcher: ["/workspace/:path*", "/api/:path*"],
};
