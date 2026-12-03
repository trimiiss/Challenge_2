import { createPublicClient, http, type PublicClient } from "viem";
import { parseTarId } from "./registry/types";

/**
 * Read-only access to the TAR smart contract the Registry deployed for a record.
 *
 * ABI subset of ITAR (DCAP.Web Contracts/TARContract.cs, contracts/interfaces/ITAR.sol):
 *   function totalVersions() view returns (uint256)
 *   function getChecksum(uint256 version) view returns (bytes32)
 *
 * On-chain versions are zero-based: the constructor pushes the first checksum as version 0,
 * so Registry version N is on-chain index N-1. (Confirmed against the local Registry by
 * scripts/smoke.ts.) We never write to the chain; the Registry does all anchoring.
 */
const TAR_ABI = [
  { type: "function", name: "totalVersions", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  {
    type: "function",
    name: "getChecksum",
    stateMutability: "view",
    inputs: [{ name: "version", type: "uint256" }],
    outputs: [{ type: "bytes32" }],
  },
] as const;

export type ChainReading =
  | { ok: true; chainId: number; address: string; checksum: string; totalVersions: number }
  | { ok: false; reason: string };

const clients = new Map<string, PublicClient>();
function client(rpcUrl: string): PublicClient {
  let c = clients.get(rpcUrl);
  if (!c) {
    c = createPublicClient({ transport: http(rpcUrl, { timeout: 5000, retryCount: 0 }) }) as PublicClient;
    clients.set(rpcUrl, c);
  }
  return c;
}

export async function readOnChainChecksum(rpcUrl: string, tarId: string, registryVersion: number): Promise<ChainReading> {
  if (!rpcUrl) return { ok: false, reason: "On-chain check disabled (CHAIN_RPC_URL is empty)." };
  const parsed = parseTarId(tarId);
  if (!parsed) return { ok: false, reason: "TAR id is not an eip155 contract reference." };
  try {
    const c = client(rpcUrl);
    const rpcChainId = await c.getChainId();
    if (rpcChainId !== parsed.chainId) {
      return { ok: false, reason: `Configured chain is ${rpcChainId}, but this TAR lives on chain ${parsed.chainId}.` };
    }
    const total = Number(await c.readContract({ address: parsed.address, abi: TAR_ABI, functionName: "totalVersions" }));
    if (registryVersion < 1 || registryVersion > total) {
      return { ok: false, reason: `The contract holds ${total} version(s); version ${registryVersion} is not on-chain.` };
    }
    const checksum = await c.readContract({
      address: parsed.address,
      abi: TAR_ABI,
      functionName: "getChecksum",
      args: [BigInt(registryVersion - 1)],
    });
    return { ok: true, chainId: rpcChainId, address: parsed.address, checksum, totalVersions: total };
  } catch (err) {
    const msg = (err as Error)?.message?.split("\n")[0] ?? "unknown error";
    return { ok: false, reason: `Chain not reachable or contract call failed: ${msg}` };
  }
}

export async function chainHealth(rpcUrl: string): Promise<{ ok: boolean; chainId?: number; blockNumber?: number; message: string }> {
  if (!rpcUrl) return { ok: false, message: "On-chain checks disabled (CHAIN_RPC_URL empty)." };
  try {
    const c = client(rpcUrl);
    const [chainId, block] = await Promise.all([c.getChainId(), c.getBlockNumber()]);
    return { ok: true, chainId, blockNumber: Number(block), message: `Chain ${chainId} reachable, block ${block}.` };
  } catch (err) {
    return { ok: false, message: `Chain RPC not reachable: ${(err as Error)?.message?.split("\n")[0] ?? "error"}` };
  }
}
