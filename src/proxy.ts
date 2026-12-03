import { NextResponse, type NextRequest } from "next/server";

/**
 * The operator workspace and write APIs have NO authentication in this proof of concept.
 * To avoid exposing them by accident when the app is reachable on the LAN (e.g. for testing the
 * QR code on a phone), they are only served when the request's Host is localhost / 127.0.0.1,
 * unless ALLOW_REMOTE_OPERATOR=true. This is a safety net, not access control: a real pilot
 * needs proper operator login (see README "Known limitations").
 */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function proxy(request: NextRequest) {
  if (process.env.ALLOW_REMOTE_OPERATOR === "true") return NextResponse.next();
  const host = (request.headers.get("host") ?? "").replace(/:\d+$/, "").toLowerCase();
  if (LOCAL_HOSTS.has(host)) return NextResponse.next();
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: { kind: "forbidden", message: "Operator API is only available on localhost in this demo." } }, { status: 403 });
  }
  return new NextResponse("The operator workspace is only available on localhost in this demo. Public passport pages are under /passport/…", {
    status: 403,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export const config = {
  matcher: ["/workspace/:path*", "/api/:path*"],
};
