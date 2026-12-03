import "server-only";
import { config } from "../env";
import { RegistryClient } from "../registry/client";
import { registryWriteQueue } from "../registry/queue";

const g = globalThis as unknown as { __reloopRegistry?: RegistryClient };

/** The one Registry client for this server process; all writes share one serial queue. */
export function registry(): RegistryClient {
  return (g.__reloopRegistry ??= new RegistryClient({
    baseUrl: config.registryBaseUrl,
    readTimeoutMs: config.readTimeoutMs,
    writeTimeoutMs: config.writeTimeoutMs,
    queue: registryWriteQueue,
  }));
}
