import { EVENT_LABELS, type PassportPayload } from "./schema";

/**
 * Human-readable list of what changed between two Registry versions of a passport.
 * Both inputs are the exact `data` the Registry returned for each version.
 * If either version does not parse as a ReLoop passport, the caller should not call this.
 */
export function describeChanges(prev: PassportPayload, next: PassportPayload): string[] {
  const out: string[] = [];

  const scalarPaths: Array<[string, (p: PassportPayload) => unknown]> = [
    ["Product name", (p) => p.product.name],
    ["Brand", (p) => p.product.brand],
    ["Model", (p) => p.product.model],
    ["Product identifier", (p) => p.product.productIdentifier],
    ["Manufacture year", (p) => p.product.manufactureYear],
    ["Country of manufacture", (p) => p.product.countryOfManufacture],
    ["Grade", (p) => p.condition.grade],
    ["Condition summary", (p) => p.condition.summary],
    ["Battery health", (p) => p.condition.batteryHealthPercent],
    ["Refurbishment date", (p) => p.refurbishment.date],
    ["Warranty status", (p) => p.warranty.status],
    ["Warranty end date", (p) => p.warranty.expiresOn],
    ["Repair guidance", (p) => p.endOfLife.repairGuidance],
    ["Recycling guidance", (p) => p.endOfLife.recyclingGuidance],
    ["Take-back offer", (p) => p.endOfLife.takeBack],
  ];
  for (const [label, get] of scalarPaths) {
    const a = get(prev);
    const b = get(next);
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      out.push(`${label}: ${fmt(a)} → ${fmt(b)}`);
    }
  }

  const prevEvents = new Map(prev.lifecycle.map((e) => [e.id, e]));
  const nextEvents = new Map(next.lifecycle.map((e) => [e.id, e]));
  for (const [id, e] of nextEvents) {
    if (!prevEvents.has(id)) out.push(`Lifecycle event added: ${EVENT_LABELS[e.type]} (${e.timestamp.slice(0, 10)})`);
    else if (JSON.stringify(prevEvents.get(id)) !== JSON.stringify(e)) out.push(`Lifecycle event edited: ${EVENT_LABELS[e.type]} (${e.timestamp.slice(0, 10)})`);
  }
  for (const [id, e] of prevEvents) if (!nextEvents.has(id)) out.push(`Lifecycle event removed: ${EVENT_LABELS[e.type]} (${e.timestamp.slice(0, 10)})`);

  const prevEv = new Map(prev.evidence.map((e) => [e.id, e]));
  const nextEv = new Map(next.evidence.map((e) => [e.id, e]));
  for (const [id, e] of nextEv) {
    if (!prevEv.has(id)) out.push(`Evidence added: ${e.title}`);
    else if (JSON.stringify(prevEv.get(id)) !== JSON.stringify(e)) out.push(`Evidence changed: ${e.title}`);
  }
  for (const [id, e] of prevEv) if (!nextEv.has(id)) out.push(`Evidence removed: ${e.title}`);

  const prevC = new Map(prev.components.map((c) => [c.id, c]));
  const nextC = new Map(next.components.map((c) => [c.id, c]));
  for (const [id, c] of nextC) {
    if (!prevC.has(id)) out.push(`Component added: ${c.name}`);
    else if (JSON.stringify(prevC.get(id)) !== JSON.stringify(c)) out.push(`Component changed: ${c.name}`);
  }
  for (const [id, c] of prevC) if (!nextC.has(id)) out.push(`Component removed: ${c.name}`);

  return out;
}

function fmt(v: unknown): string {
  if (v === undefined || v === null || v === "") return "—";
  const s = String(v);
  return s.length > 60 ? `“${s.slice(0, 57)}…”` : `“${s}”`;
}
