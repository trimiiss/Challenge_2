import { NextResponse } from "next/server";
import { chainHealth } from "@/lib/chain";
import { config } from "@/lib/env";
import { registry } from "@/lib/services/registry-instance";

export const dynamic = "force-dynamic";

/** "Check Registry connection": loads the Registry's Swagger document and pings the chain RPC. */
export async function GET() {
  const reg = registry();
  const [r, c] = await Promise.all([reg.health(), chainHealth(config.chainRpcUrl)]);
  return NextResponse.json({
    registry: { ...r, baseUrl: config.registryBaseUrl },
    chain: c,
    pendingWrites: reg.pendingWrites,
    checkedAt: new Date().toISOString(),
  });
}
