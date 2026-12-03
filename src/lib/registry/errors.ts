export type RegistryErrorKind =
  | "unreachable" // network error, connection refused, DNS
  | "timeout" // no answer within the timeout
  | "not_found" // 404 from the Registry
  | "http" // any other non-success HTTP status
  | "malformed" // 2xx but the body does not match the documented TAR shape
  | "busy"; // a duplicate submission is already in flight

export class RegistryError extends Error {
  readonly kind: RegistryErrorKind;
  readonly status?: number;
  readonly detail?: string;

  constructor(kind: RegistryErrorKind, message: string, opts: { status?: number; detail?: string; cause?: unknown } = {}) {
    super(message, { cause: opts.cause });
    this.name = "RegistryError";
    this.kind = kind;
    this.status = opts.status;
    this.detail = opts.detail;
  }

  /** A message safe to show to an operator. Never includes secrets. */
  toUserMessage(): string {
    switch (this.kind) {
      case "unreachable":
        return "The Compellio Registry cannot be reached. Is it running? (cd registry && docker compose up -d)";
      case "timeout":
        return "The Registry did not answer in time. It may still be starting, or the chain is slow. Nothing is shown as registered until the Registry confirms it.";
      case "not_found":
        return "The Registry has no record with this TAR ID.";
      case "malformed":
        return "The Registry answered, but the response did not match the documented TAR format, so it was not trusted.";
      case "busy":
        return "This submission is already being registered. Please wait for it to finish.";
      case "http":
      default:
        return `The Registry returned an error${this.status ? ` (HTTP ${this.status})` : ""}.${
          this.detail ? ` ${this.detail}` : ""
        }`;
    }
  }
}

export function toRegistryError(err: unknown): RegistryError {
  if (err instanceof RegistryError) return err;
  const e = err as { name?: string; message?: string; cause?: { code?: string } };
  if (e?.name === "TimeoutError" || e?.name === "AbortError") {
    return new RegistryError("timeout", "Registry request timed out", { cause: err });
  }
  return new RegistryError("unreachable", e?.message ?? "Registry request failed", { cause: err });
}
