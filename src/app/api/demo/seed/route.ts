import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { seedDemo } from "@/lib/seed/run";

export const dynamic = "force-dynamic";
export const maxDuration = 600;

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { replace?: boolean };
    return NextResponse.json(await seedDemo({ replace: body.replace === true }));
  } catch (err) {
    return errorResponse(err);
  }
}
