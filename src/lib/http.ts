import "server-only";
import { NextResponse } from "next/server";
import { RegistryError } from "./registry/errors";
import { ConflictError, NotFoundError, ValidationError } from "./services/passports";

export interface ApiError {
  error: { kind: string; message: string; issues?: Array<{ path: string; message: string }> };
}

/** Maps errors to honest HTTP responses. Never returns a fake success. */
export function errorResponse(err: unknown): NextResponse<ApiError> {
  if (err instanceof ValidationError) {
    return NextResponse.json({ error: { kind: "validation", message: err.message, issues: err.issues } }, { status: 400 });
  }
  if (err instanceof ConflictError) {
    return NextResponse.json({ error: { kind: "conflict", message: err.message } }, { status: 409 });
  }
  if (err instanceof NotFoundError) {
    return NextResponse.json({ error: { kind: "not_found", message: err.message } }, { status: 404 });
  }
  if (err instanceof RegistryError) {
    const status = err.kind === "timeout" ? 504 : err.kind === "not_found" ? 404 : 502;
    console.error(`[registry] ${err.kind}: ${err.message}${err.detail ? ` — ${err.detail}` : ""}`);
    return NextResponse.json({ error: { kind: `registry_${err.kind}`, message: err.toUserMessage() } }, { status });
  }
  console.error("[api] unexpected error", err);
  return NextResponse.json({ error: { kind: "internal", message: "Unexpected server error. See the server log." } }, { status: 500 });
}
