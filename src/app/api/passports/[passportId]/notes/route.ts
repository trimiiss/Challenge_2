import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { updatePrivateNotes } from "@/lib/services/passports";

/** Private operator notes: stored in the local index only, never sent to the Registry. */
export async function PATCH(req: Request, { params }: { params: Promise<{ passportId: string }> }) {
  try {
    const { passportId } = await params;
    const { notes } = (await req.json()) as { notes?: string };
    await updatePrivateNotes(passportId, typeof notes === "string" ? notes : "");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
