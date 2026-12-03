import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { ValidationError, publicPath, updatePassport } from "@/lib/services/passports";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ passportId: string }> };

/** Update = PUT to the Registry, which adds a new TAR version. */
export async function PUT(req: Request, { params }: Ctx) {
  try {
    const { passportId } = await params;
    const body = (await req.json()) as { input?: unknown; expectedVersion?: number; idempotencyKey?: string };
    if (typeof body.expectedVersion !== "number") {
      throw new ValidationError("expectedVersion is required", [{ path: "expectedVersion", message: "Required" }]);
    }
    const result = await updatePassport(passportId, body.input, body.expectedVersion, body.idempotencyKey);
    return NextResponse.json(
      {
        passportId,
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
