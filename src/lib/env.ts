import "server-only";

/**
 * Server-side configuration. Never import this from a client component:
 * the `server-only` import makes the build fail if that happens.
 */
function read(name: string, fallback: string): string {
  const v = process.env[name];
  return v && v.trim().length > 0 ? v.trim() : fallback;
}

export const config = {
  /** Base URL of the TAR resource, e.g. http://localhost:8080/api/v1/TAR */
  registryBaseUrl: read("COMPELLIO_REGISTRY_BASE_URL", "http://localhost:8080/api/v1/TAR").replace(/\/+$/, ""),
  /** Optional JSON-RPC endpoint of the chain the Registry anchors to (local Anvil by default). Empty disables on-chain checks. */
  chainRpcUrl: process.env.CHAIN_RPC_URL === undefined ? "http://localhost:8545" : process.env.CHAIN_RPC_URL.trim(),
  /**
   * JSON-RPC the VISITOR'S BROWSER uses to read the on-chain checksum itself, so the check does not
   * depend on trusting this server. Defaults to CHAIN_RPC_URL. For a phone demo or a public deployment,
   * set it to an RPC the visitor can reach (e.g. https://node.shadownet.etherlink.com).
   */
  publicChainRpcUrl:
    process.env.PUBLIC_CHAIN_RPC_URL === undefined
      ? process.env.CHAIN_RPC_URL === undefined
        ? "http://localhost:8545"
        : process.env.CHAIN_RPC_URL.trim()
      : process.env.PUBLIC_CHAIN_RPC_URL.trim(),
  /** Public origin used in QR codes and share links. */
  publicBaseUrl: read("PUBLIC_BASE_URL", "http://localhost:3000").replace(/\/+$/, ""),
  /** Where the local passport index and uploaded evidence live. */
  dataDir: read("RELOOP_DATA_DIR", ".data"),
  /** Timeouts (ms). Writes deploy or call a smart contract, so they are slow. */
  readTimeoutMs: Number(read("REGISTRY_READ_TIMEOUT_MS", "10000")),
  writeTimeoutMs: Number(read("REGISTRY_WRITE_TIMEOUT_MS", "120000")),
};

export function registryOrigin(): string {
  return new URL(config.registryBaseUrl).origin;
}
