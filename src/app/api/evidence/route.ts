import { NextResponse } from "next/server";
import { ALLOWED_MEDIA_TYPES, MAX_EVIDENCE_BYTES, storeEvidence } from "@/lib/store/evidence-store";

/** Operator upload. Returns the SHA-256 that the passport will reference. */
export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: { kind: "validation", message: "No file uploaded" } }, { status: 400 });
    if (file.size > MAX_EVIDENCE_BYTES) return NextResponse.json({ error: { kind: "validation", message: "File is larger than 5 MB" } }, { status: 413 });
    if (!ALLOWED_MEDIA_TYPES.has(file.type)) {
      return NextResponse.json({ error: { kind: "validation", message: "Only PDF, PNG, JPEG or plain-text files are accepted" } }, { status: 415 });
    }
    const meta = await storeEvidence(new Uint8Array(await file.arrayBuffer()), file.name, file.type, false);
    return NextResponse.json({ sha256: meta.sha256, filename: meta.filename, mediaType: meta.mediaType, size: meta.size }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: { kind: "validation", message: (err as Error).message } }, { status: 400 });
  }
}
