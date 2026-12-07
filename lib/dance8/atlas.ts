/**
 * lib/dance8/atlas.ts
 * ----------------------------------------------------------------------------
 * Dance8 Atlas, LOD-0 (canon D8-26 to D8-31): the node registry as code, and
 * the checks every later level must pass. Reads canon; computes nothing
 * creative. A route is three distinct, registered nodes; a cultural profile
 * entry needs provenance and a review status; a performed event must already
 * have passed the Kirtled and Dance8 validators (passed in, never re-judged
 * here).
 */
import { ATLAS_EXPRESSIONS, ATLAS_NODE_TOTAL, ATLAS_NODES, ATLAS_PENDING_SLOTS, ATLAS_ROUTES } from "../canon/vocab";

export type AtlasNode = (typeof ATLAS_NODES)[number];
export type AtlasNodeId = AtlasNode["id"];
export type ExpressionWord = (typeof ATLAS_EXPRESSIONS)[number]["word"];

export function atlasNode(id: string): AtlasNode | null {
  return ATLAS_NODES.find((n) => n.id === id) ?? null;
}

export interface CheckResult { ok: boolean; problems: string[] }

/** A composition route: exactly three distinct registered nodes. */
export function checkRoute(ids: readonly string[]): CheckResult {
  const problems: string[] = [];
  if (ids.length !== 3) problems.push(`a route has three nodes, got ${ids.length}`);
  if (new Set(ids).size !== ids.length) problems.push("a route repeats a node");
  for (const id of ids) if (!atlasNode(id)) problems.push(`unknown node ${id}`);
  return { ok: problems.length === 0, problems };
}

export type ReviewStatus = "pending" | "reviewed" | "rejected";
export interface ProfileEntry {
  dimension: number;            // 1-8, ATLAS_DIMENSIONS
  text: string;
  provenance: { source: string; permission: string | null }[];
  reviewStatus: ReviewStatus;
  reviewer: string | null;
}

/** D8-26: no cultural data without provenance and review; a reviewed entry names its reviewer. */
export function checkProfileEntry(e: ProfileEntry): CheckResult {
  const problems: string[] = [];
  if (!(Number.isInteger(e.dimension) && e.dimension >= 1 && e.dimension <= 8)) problems.push("dimension must be 1-8");
  if (!e.text.trim()) problems.push("empty entry");
  if (!e.provenance.length || e.provenance.some((p) => !p.source.trim())) problems.push("every entry needs a named source");
  if (e.reviewStatus === "reviewed" && !e.reviewer) problems.push("a reviewed entry names its reviewer");
  return { ok: problems.length === 0, problems };
}

/** Only reviewed entries may be shown as fact; pending ones are labelled as research. */
export function usableAsFact(e: ProfileEntry): boolean {
  return checkProfileEntry(e).ok && e.reviewStatus === "reviewed";
}

/** D8-29: Perform uses only events the existing validators passed. */
export interface PerformEvent { kirtledValid: boolean; dance8Valid: boolean; id: string }
export function performable(events: readonly PerformEvent[]): { play: PerformEvent[]; held: string[] } {
  const play = events.filter((e) => e.kirtledValid && e.dance8Valid);
  return { play, held: events.filter((e) => !(e.kirtledValid && e.dance8Valid)).map((e) => e.id) };
}

/** D8-31 geographic integrity for LOD-0. */
export function registryIntegrity(): CheckResult {
  const problems: string[] = [];
  const ids = ATLAS_NODES.map((n) => n.id);
  if (new Set(ids).size !== ids.length) problems.push("duplicate node id");
  if (ids.length + ATLAS_PENDING_SLOTS !== ATLAS_NODE_TOTAL) problems.push("nodes plus pending slots must make 18");
  for (const n of ATLAS_NODES) {
    if (!(n.lat >= -90 && n.lat <= 90 && n.lon >= -180 && n.lon <= 180)) problems.push(`${n.id}: coordinates out of range`);
    if (n.expression !== null && !ATLAS_EXPRESSIONS.some((x) => x.word === n.expression)) problems.push(`${n.id}: unknown expression`);
  }
  for (const r of ATLAS_ROUTES) {
    const c = checkRoute(r.nodes);
    if (!c.ok) problems.push(`route ${r.id}: ${c.problems.join("; ")}`);
  }
  return { ok: problems.length === 0, problems };
}
