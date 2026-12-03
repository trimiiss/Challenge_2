import { NextResponse } from "next/server";
import { passportPayloadSchema } from "@/lib/passport/schema";
import { registry } from "@/lib/services/registry-instance";
import { readEvidence } from "@/lib/store/evidence-store";
import { tarIdFrom } from "@/lib/registry/types";

export const dynamic = "force-dynamic";

/**
 * Public evidence download. A file is served only if the passport (as read from the Registry
 * right now) lists this hash with publicFile=true, and the stored bytes still hash to it.
 */
export async function GET(req: Request, { params }: { params: Promise<{ chain: string; address: string; sha: string }> }) {
  const { chain, address, sha } = await params;
  if (!/^\d+$/.test(chain) || !/^(0x)?[0-9a-f]{40}$/i.test(address) || !/^[0-9a-f]{64}$/.test(sha)) {
    return new NextResponse("Not found", { status: 404 });
  }
  const v = Number(new URL(req.url).searchParams.get("v") ?? "");
  try {
    const tarId = tarIdFrom(chain, address);
    const tar = Number.isInteger(v) && v > 0 ? await registry().getVersion(tarId, v) : await registry().getLatest(tarId);
    const parsed = passportPayloadSchema.safeParse(tar.data);
    const item = parsed.success ? parsed.data.evidence.find((e) => e.sha256 === sha) : undefined;
    if (!item || !item.publicFile) return new NextResponse("This evidence file is not public.", { status: 403 });
    const file = await readEvidence(sha);
    if (!file) return new NextResponse("Evidence file is not available on this server.", { status: 404 });
    const { createHash } = await import("node:crypto");
    if (createHash("sha256").update(file.bytes).digest("hex") !== sha) {
      return new NextResponse("Stored file no longer matches the registered hash; not served.", { status: 409 });
    }
    return new NextResponse(new Uint8Array(file.bytes), {
      headers: {
        "Content-Type": file.meta.mediaType === "text/plain" ? "text/plain; charset=utf-8" : file.meta.mediaType,
        "Content-Disposition": `inline; filename="${file.meta.filename}"`,
        "X-Evidence-SHA256": sha,
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new NextResponse("Registry not available; cannot confirm this file is public.", { status: 503 });
  }
}
