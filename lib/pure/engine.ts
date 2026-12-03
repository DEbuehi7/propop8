// lib/pure/engine.ts
//
// Pure AI v1's one job: a plain request in, a checked SongSpec out.
//
//   buildPrompt   the instructions and context any model needs, used both for
//                 a live API call and for the free manual bridge (paste into a
//                 subscription app)
//   validateReply the ONE validation path. A live API reply and a pasted reply
//                 go through exactly the same shape and canon checks
//   provenance    written by this code, never taken from what a reply says
//                 about itself
//
// Evidence levels, never blurred. v1 can reach the first three only:
//   structural  the reply has the SongSpec shape
//   canonical   it also passed every check in lib/pure/checks.ts
//   exported    a paste-ready Suno block or a Dance8 reference file was written
// Not produced by v1, and never claimed: rendered audio, audio measured to
// follow the spec, a Dance8 performance that actually ran.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { CANON_VERSION, canonSnapshot, stableStringify } from "../canon";
import { kirtledArms } from "../dance8/harmony/arms";
import { triadName } from "../dance8/harmony/lattice";
import { RIGHTS_DISCLAIMER, runChecks, type CheckResult } from "./checks";
import { ARTISTS_PATH, BLOCKED_NAMES_PATH, family, type Registry } from "./registry";
import { parseSpec, specSkeleton, SPEC_SCHEMA, type FamilyId, type SongSpec } from "./spec";

/** Bump when the checks or prompt change meaning, so old records show as checked under older rules. */
export const PURE_RULES_VERSION = "1.0.0";
export const RECORD_SCHEMA = 1 as const;

export const NOT_PRODUCED_BY_V1 = ["rendered audio", "audio measured to follow the spec", "a Dance8 performance that actually ran"] as const;

export interface RequestContext {
  request: string;
  family: FamilyId;
  ensemble: string;
  embodiment: string;
  /** Real artists the request mentions, kept out of the song by the rights screen. */
  references: string[];
}

export type Source =
  | { kind: "api"; provider: string; model: string; usd: number | null; inputTokens: number | null; outputTokens: number | null }
  | { kind: "manual"; file: string };

export interface SpecRecord {
  record: typeof RECORD_SCHEMA;
  evidence: "invalid" | "structural" | "canonical";
  spec: SongSpec | null;
  errors: string[];
  checks: CheckResult[];
  provenance: {
    specSchema: typeof SPEC_SCHEMA;
    rulesVersion: string;
    canonVersion: string;
    canonHash: string;
    requestHash: string;
    /** "context" when the request came from the prompt file this code wrote; "reply" when only the reply said it. */
    requestFrom: "context" | "reply";
    source: Source;
    recordedAt: string;
  };
  notes: string[];
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** Hash of every rule a spec is checked against: AIM canon, the artist registry, the name list and these rules. */
export function canonHash(): string {
  return sha([stableStringify(canonSnapshot()), readFileSync(ARTISTS_PATH, "utf8"), readFileSync(BLOCKED_NAMES_PATH, "utf8"), PURE_RULES_VERSION].join("\n"));
}

export function requestHash(ctx: RequestContext): string {
  return sha(stableStringify({ ...ctx, request: ctx.request.trim().replace(/\s+/g, " "), references: [...ctx.references].map((r) => r.trim()).sort() }));
}

// ---- Prompt -------------------------------------------------------------------

export function buildPrompt(ctx: RequestContext, reg: Registry): { system: string; user: string } {
  const fam = family(reg, ctx.family);
  if (!fam) throw new Error(`no artist family "${ctx.family}"`);
  const members = fam.ensembles[ctx.ensemble];
  if (!members) throw new Error(`${fam.name} has no "${ctx.ensemble}" (${Object.keys(fam.ensembles).join(", ")})`);
  const arms = kirtledArms().map((a) => `arm ${a.arm}: ${a.strip.map(triadName).join(", ")}`).join("\n");
  const system = [
    "You write one song specification as JSON for the Pure AI engine. Reply with the JSON object only: no prose, no code fence.",
    "Rules that the engine checks with code (a reply that breaks one is rejected):",
    "1. KIRTLED loop: \"loop\" is a list of plain major or minor triads (\"C\", \"Am\", \"F#m\", \"Bb\"), first chord repeated at the end. Each change moves ONE voice by a step and the other two hold, i.e. neighbouring triangles: R (C<->Am), P (A<->Am) or L (C<->Em). No sevenths, sus, dim or aug.",
    `   The KIRTLED arms (R and P stay on an arm; L leaves it):\n${arms}`,
    "2. \"voices\": exactly three entries, low, middle and high. A voice may be doubled by several singers or carried by an instrument written \"instrument:kora\".",
    "3. Every singer in \"sections\" and \"voices\" must be one of the ensemble members listed below, spelled exactly.",
    "4. Real artists in the request are references only. Put their names in \"references\", describe what to borrow in \"traits\" (era, instruments, delivery), and never put a real name in the title, style, lyrics or singers. Write original lyrics; never imitate a real singer's voice.",
    "5. \"style\" is a Suno style block under 1,000 characters: tempo, named real instruments, vocal descriptions, mood.",
    "6. Any section whose language is not \"en\" needs \"meaning\": one plain English meaning per line. Use only words you are certain of in that language.",
    "7. Clean, AIM-compliant content: no explicit lyrics.",
  ].join("\n");
  const user = [
    `Request: ${ctx.request}`,
    `Artist family: ${fam.name} (${fam.kind}). ${fam.about}`,
    `Ensemble "${ctx.ensemble}": ${members.join(", ")}`,
    ...(fam.dancers?.length ? [`Dancers (may appear in the Dance8 cue, never sing): ${fam.dancers.join(", ")}`] : []),
    `Embodiment: ${ctx.embodiment} (a look of ${fam.name}, not a new artist)`,
    `Voice: ${/^TODO/i.test(fam.voice) ? "not yet defined by the owner. Describe no specific voice, timbre or range; leave vocal descriptions general" : fam.voice}`,
    `Style notes: ${/^TODO/i.test(fam.style) ? "not yet defined by the owner. Take the style from the request only" : fam.style}`,
    ctx.references.length ? `References named in the request (traits only, never in the song): ${ctx.references.join(", ")}` : "References named in the request: none",
    "",
    "Fill this JSON shape, keeping every key; set \"request\", \"family\", \"ensemble\" and \"embodiment\" to the values above:",
    JSON.stringify({ ...specSkeleton(), request: ctx.request, family: ctx.family, ensemble: ctx.ensemble, embodiment: ctx.embodiment, references: ctx.references }, null, 2),
  ].join("\n");
  return { system, user };
}

/** The JSON object inside a reply, tolerating a code fence or stray prose around it. */
export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try { return JSON.parse(trimmed); } catch { /* fall through */ }
  const fence = /```(?:json)?\s*([\s\S]*?)```/.exec(trimmed);
  if (fence) { try { return JSON.parse(fence[1]); } catch { /* fall through */ } }
  const a = trimmed.indexOf("{");
  const b = trimmed.lastIndexOf("}");
  if (a >= 0 && b > a) { try { return JSON.parse(trimmed.slice(a, b + 1)); } catch { /* fall through */ } }
  return undefined;
}

// ---- The one validation path ---------------------------------------------------

export function validateReply(
  replyText: string, ctx: RequestContext | null, reg: Registry, blocked: string[], source: Source, now = new Date(),
): SpecRecord {
  const raw = extractJson(replyText);
  const { spec, errors } = raw === undefined ? { spec: null, errors: ["the reply holds no readable JSON object"] } : parseSpec(raw);
  const notes: string[] = [RIGHTS_DISCLAIMER, `Not produced by v1: ${NOT_PRODUCED_BY_V1.join("; ")}.`];
  let checks: CheckResult[] = [];
  if (spec) {
    if (ctx) {
      // The request context this code wrote wins over whatever the reply claims.
      const mismatch = (["request", "family", "ensemble", "embodiment"] as const).filter((k) => spec[k] !== ctx[k]);
      if (mismatch.length) {
        errors.push(`the reply changed ${mismatch.join(", ")} from the request; regenerate it`);
      }
      spec.references = [...new Set([...spec.references, ...ctx.references])];
    }
    if (!errors.length) checks = runChecks(spec, reg, blocked);
  }
  const ctxForHash: RequestContext = ctx ?? (spec
    ? { request: spec.request, family: spec.family, ensemble: spec.ensemble, embodiment: spec.embodiment, references: spec.references }
    : { request: "", family: "edo", ensemble: "", embodiment: "", references: [] });
  const evidence = !spec || errors.length ? "invalid" : checks.every((c) => c.pass) ? "canonical" : "structural";
  return {
    record: RECORD_SCHEMA,
    evidence,
    spec: errors.length ? null : spec,
    errors,
    checks,
    provenance: {
      specSchema: SPEC_SCHEMA, rulesVersion: PURE_RULES_VERSION, canonVersion: CANON_VERSION, canonHash: canonHash(),
      requestHash: requestHash(ctxForHash), requestFrom: ctx ? "context" : "reply", source, recordedAt: now.toISOString(),
    },
    notes,
  };
}

// ---- Local store and reuse -----------------------------------------------------

export const specsDir = (home: string) => join(home, "specs");

export function cacheKey(reqHash: string, canon: string, provider: string, model: string): string {
  return sha([reqHash, canon, provider, model].join("|")).slice(0, 24);
}

export async function saveRecord(home: string, rec: SpecRecord, name: string): Promise<string> {
  await mkdir(specsDir(home), { recursive: true });
  const path = join(specsDir(home), `${name}.json`);
  await writeFile(path, JSON.stringify(rec, null, 2) + "\n");
  return path;
}

/**
 * A previously validated record for the same request, the same rules and the
 * same provider and model, if one exists. Reused instead of paying again.
 */
export async function findReusable(home: string, key: string): Promise<{ path: string; record: SpecRecord } | null> {
  let names: string[] = [];
  try { names = await readdir(specsDir(home)); } catch { return null; }
  const current = canonHash();
  for (const n of names.filter((x) => x.startsWith(`api-${key}`) && x.endsWith(".json")).sort().reverse()) {
    const path = join(specsDir(home), n);
    const record = JSON.parse(await readFile(path, "utf8")) as SpecRecord;
    if (record.evidence === "canonical" && record.provenance.canonHash === current) return { path, record };
  }
  return null;
}
