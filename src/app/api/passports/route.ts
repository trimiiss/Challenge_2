import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { createPassport, listPassports, publicPath } from "@/lib/services/passports";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ items: await listPassports() });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { input?: unknown; idempotencyKey?: string };
    const result = await createPassport(body.input, typeof body.idempotencyKey === "string" ? body.idempotencyKey : undefined);
    return NextResponse.json(
      {
        passportId: result.passportId,
        tar: { id: result.tar.id, version: result.tar.version, checksum: result.tar.checksum },
        verification: { overall: result.verification.overall, registry: result.verification.registry, chain: result.verification.chain },
        publicPath: publicPath(result.tar.id),
      },
      { status: 201 },
    );
  } catch (err) {
    return errorResponse(err);
  }
}
