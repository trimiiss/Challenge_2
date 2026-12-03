import "server-only";
import { RegistryError } from "../registry/errors";
import { mutateIndex, readIndex } from "../store/index-store";
import { PASSPORT_SCHEMA_VERSION, PASSPORT_TYPE } from "../passport/schema";
import { registry } from "./registry-instance";

/**
 * TAR Profiles, following "Data initialization" in the DCAP.Web README, as the BlockJump guide asks
 * ("in the Compellio model a record points to a profile that describes its type. Start from Data
 * initialization in the README"):
 *
 *   1. Root profile asset schema       (payload copied verbatim from the README)
 *   2. ReLoop asset profile            (@context = [<root schema TAR id>, {...}], like the README's DCAP profile)
 *   3. Every passport                  (@context = <ReLoop profile TAR id>)
 *
 * `.example` domains are reserved and used on purpose: this is a demo vocabulary, not a standard.
 */

/** Verbatim from https://github.com/compellio/DCAP.Web#root-profile-asset-schema */
export const ROOT_ASSET_SCHEMA = {
  "@context": {
    "@version": 1.1,
    foaf: "http://xmlns.com/foaf/0.1/",
    schema: "http://schema.org/",
    skos: "http://www.w3.org/2004/02/skos/core#",
    xsd: "http://www.w3.org/2001/XMLSchema#",
    rdf: "http://www.w3.org/1999/02/22-rdf-syntax-ns#",
    organization_key: {
      "@id": "https://gateway.satp.ietf.org/asset_schema_org_key",
      "@context": {
        public_key: { "@id": "https://gateway.satp.ietf.org/asset_schema_pub_key", "@type": "schema:string" },
        issued: { "@id": "https://gateway.satp.ietf.org/asset_schema_key_issued", "@type": "schema:string" },
      },
    },
    qualities: { "@id": "https://gateway.satp.ietf.org/asset_schema_qualities" },
  },
  "@id": "https://gateway.satp.ietf.org/asset_schema/",
};

const NS = "https://reloop.example/asset_profile";

/** ReLoop asset profile, modelled on the README's "DCAP profile asset schema". */
export function reloopProfilePayload(rootSchemaTarId: string) {
  const term = (name: string, type = "schema:string") => ({ "@id": `${NS}/${name}`, "@type": type });
  return {
    "@context": [
      rootSchemaTarId,
      {
        "@version": 1.1,
        asset_schema: "https://gateway.satp.ietf.org/asset_schema/",
        reloop: {
          "@id": `${NS}/refurbished_device_passport`,
          "@context": {
            passportId: term("passport_id"),
            product: { "@id": `${NS}/product` },
            condition: { "@id": `${NS}/condition` },
            refurbishment: { "@id": `${NS}/refurbishment` },
            warranty: { "@id": `${NS}/warranty` },
            components: { "@id": `${NS}/components`, "@container": "@list" },
            lifecycle: { "@id": `${NS}/lifecycle_events`, "@container": "@list" },
            evidence: { "@id": `${NS}/evidence`, "@container": "@set" },
            sha256: term("evidence_sha256"),
            endOfLife: { "@id": `${NS}/end_of_life` },
            revisedAt: term("revised_at", "xsd:dateTime"),
          },
        },
      },
    ],
    "@id": `${NS}/refurbished_device_passport/v1`,
    "schema:title": "Asset Profile for Refurbished Device Passports (ReLoop demo)",
    "schema:description":
      "Digital Product Passports for refurbished computers: product identity, declared components, lifecycle events, evidence referenced by SHA-256, warranty and end-of-life guidance. Demonstration profile for the BlockJump Challenge 2 PoC; not a regulatory standard.",
    "schema:organization": {
      "@id": "https://reloop.example/",
      "schema:name": "ReLoop Passport (demo, fictional organisation)",
    },
    "tar:qualities": {
      owner_transferability: "non transferable",
      network_transferability: "evm_compatible_network",
      jurisdiction: { ownerJurisdictionScope: { territory: "Kosovo" } },
    },
    "reloop:recordType": PASSPORT_TYPE,
    "reloop:payloadSchemaVersion": PASSPORT_SCHEMA_VERSION,
    "reloop:trustModel":
      "Checksums prove a registered payload has not changed since registration. They do not prove that the operator's claims are true.",
    "reloop:demo": true,
  };
}

async function exists(tarId: string | undefined): Promise<boolean> {
  if (!tarId) return false;
  try {
    await registry().getLatest(tarId);
    return true;
  } catch (err) {
    // A wiped local chain/Registry no longer knows the TAR: register it again.
    if (err instanceof RegistryError && err.kind === "not_found") return false;
    throw err;
  }
}

const g = globalThis as unknown as { __reloopProfileInit?: Promise<string> };

/**
 * Returns the ReLoop profile TAR ID, registering the root schema and the profile (one at a time)
 * if this Registry does not have them yet.
 */
export async function ensureProfile(): Promise<string> {
  // Collapse concurrent first calls into one registration.
  if (g.__reloopProfileInit) return g.__reloopProfileInit;
  g.__reloopProfileInit = (async () => {
    const idx = await readIndex();
    const p = idx.profile;
    if (p?.rootSchemaTarId && (await exists(p.rootSchemaTarId)) && (await exists(p.tarId))) return p.tarId;

    let rootId = p?.rootSchemaTarId;
    if (!(await exists(rootId))) {
      rootId = (await registry().create(ROOT_ASSET_SCHEMA)).id;
    }
    const profile = await registry().create(reloopProfilePayload(rootId!));
    await mutateIndex((i) => {
      i.profile = { tarId: profile.id, checksum: profile.checksum, registeredAt: new Date().toISOString(), rootSchemaTarId: rootId };
    });
    return profile.id;
  })();
  try {
    return await g.__reloopProfileInit;
  } finally {
    g.__reloopProfileInit = undefined;
  }
}

export async function profileInfo(): Promise<{ profileTarId?: string; rootSchemaTarId?: string }> {
  const idx = await readIndex();
  return { profileTarId: idx.profile?.tarId, rootSchemaTarId: idx.profile?.rootSchemaTarId };
}
