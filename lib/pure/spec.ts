// lib/pure/spec.ts
//
// The SongSpec: what Pure AI v1 produces. One plain request becomes one
// structured song description that can be pasted into Suno today and handed
// to Dance8 later. This file only checks the SHAPE of a spec (is every field
// there, of the right kind). Whether it obeys KIRTLED, the artist registry and
// the rights screen is lib/pure/checks.ts. Pure and deterministic; no I/O.

export const SPEC_SCHEMA = 1 as const;

export type FamilyId = "teho" | "stuttr" | "edo";
export const FAMILY_IDS: readonly FamilyId[] = ["teho", "stuttr", "edo"];

export interface SpecSection {
  /** "Intro", "Verse 1", "Chorus" ... */
  name: string;
  /** Who sings it; every name must belong to the chosen ensemble. */
  singers: string[];
  /** ISO 639-1 code, e.g. "en", "es", "yo". */
  language: string;
  lines: string[];
  /** One meaning per line, required when language is not "en". Never pasted into Suno. */
  meaning?: string[];
}

export interface SpecVoice {
  /** The harmony voice, low to high: "low", "middle", "high". */
  voice: "low" | "middle" | "high";
  /** One or more singers (or an instrument) carrying that voice. */
  sungBy: string[];
}

export interface SongSpec {
  schema: typeof SPEC_SCHEMA;
  title: string;
  /** The request in the owner's words. */
  request: string;
  family: FamilyId;
  /** Key of the family's ensembles, e.g. "solo", "trio", "quad". */
  ensemble: string;
  /** An embodiment id from the registry, e.g. "humanoid", "cybernetic". */
  embodiment: string;
  era: string | null;
  place: string | null;
  bpm: number;
  meter: string;
  /** Closed chord loop, first chord repeated at the end: ["Am", "C", "Am"]. Triads only in v1. */
  loop: string[];
  voices: SpecVoice[];
  /** Real artists the request referred to: kept as traits only, never in the song. */
  references: string[];
  /** Traits taken from the references (era, instruments, delivery), never names. */
  traits: string[];
  /** The Suno style block. */
  style: string;
  sections: SpecSection[];
  /** One repeatable move, in plain words. */
  dance8Cue: string;
}

export interface ParseResult {
  spec: SongSpec | null;
  errors: string[];
}

const isStr = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const isStrArr = (v: unknown, allowEmpty = false): v is string[] =>
  Array.isArray(v) && (allowEmpty || v.length > 0) && v.every((x) => typeof x === "string");
const nullableStr = (v: unknown): v is string | null => v === null || typeof v === "string";

/**
 * Checks the shape of untrusted JSON (from a model or a pasted reply).
 * Never throws; returns every problem it finds.
 */
export function parseSpec(raw: unknown): ParseResult {
  const errors: string[] = [];
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { spec: null, errors: ["not a JSON object"] };
  const r = raw as Record<string, unknown>;
  const need = (ok: boolean, msg: string) => { if (!ok) errors.push(msg); };

  need(r.schema === SPEC_SCHEMA, `schema must be ${SPEC_SCHEMA}`);
  need(isStr(r.title), "title: a non-empty string");
  need(isStr(r.request), "request: a non-empty string");
  need(typeof r.family === "string" && (FAMILY_IDS as readonly string[]).includes(r.family), `family: one of ${FAMILY_IDS.join(", ")}`);
  need(isStr(r.ensemble), "ensemble: a non-empty string");
  need(isStr(r.embodiment), "embodiment: a non-empty string");
  need(nullableStr(r.era), "era: a string or null");
  need(nullableStr(r.place), "place: a string or null");
  need(typeof r.bpm === "number" && Number.isFinite(r.bpm), "bpm: a number");
  need(isStr(r.meter), "meter: a non-empty string, e.g. \"4/4\"");
  need(isStrArr(r.loop), "loop: a non-empty list of chord symbols");
  need(isStrArr(r.references, true), "references: a list of strings (may be empty)");
  need(isStrArr(r.traits, true), "traits: a list of strings (may be empty)");
  need(isStr(r.style), "style: a non-empty string");
  need(isStr(r.dance8Cue), "dance8Cue: a non-empty string");

  if (!Array.isArray(r.voices) || r.voices.length === 0) errors.push("voices: a non-empty list");
  else r.voices.forEach((v, i) => {
    const o = v as Record<string, unknown>;
    if (typeof v !== "object" || v === null) return errors.push(`voices[${i}]: an object`);
    need(o.voice === "low" || o.voice === "middle" || o.voice === "high", `voices[${i}].voice: low, middle or high`);
    need(isStrArr(o.sungBy), `voices[${i}].sungBy: a non-empty list of names`);
  });

  if (!Array.isArray(r.sections) || r.sections.length === 0) errors.push("sections: a non-empty list");
  else r.sections.forEach((s, i) => {
    const o = s as Record<string, unknown>;
    if (typeof s !== "object" || s === null) return errors.push(`sections[${i}]: an object`);
    need(isStr(o.name), `sections[${i}].name: a non-empty string`);
    need(isStrArr(o.singers), `sections[${i}].singers: a non-empty list`);
    need(isStr(o.language) && /^[a-z]{2,3}$/.test(o.language as string), `sections[${i}].language: a language code such as "en"`);
    need(isStrArr(o.lines), `sections[${i}].lines: a non-empty list`);
    need(o.meaning === undefined || isStrArr(o.meaning), `sections[${i}].meaning: a list of strings when given`);
  });

  return { spec: errors.length ? null : (raw as SongSpec), errors };
}

/** The JSON skeleton shown to a model or pasted into a subscription app. */
export function specSkeleton(): SongSpec {
  return {
    schema: SPEC_SCHEMA,
    title: "Song title",
    request: "the request, word for word",
    family: "edo",
    ensemble: "trio",
    embodiment: "humanoid",
    era: "1935",
    place: "Lagos",
    bpm: 96,
    meter: "4/4",
    loop: ["Am", "C", "Am"],
    voices: [
      { voice: "low", sungBy: ["EDO EDO BOY"] },
      { voice: "middle", sungBy: ["NIKA NIKA"] },
      { voice: "high", sungBy: ["IARA IARA"] },
    ],
    references: [],
    traits: ["traits taken from any referenced artist or era, never names"],
    style: "Suno style block: tempo, real instruments, vocal descriptions, mood",
    sections: [
      { name: "Verse 1", singers: ["EDO EDO BOY"], language: "en", lines: ["first line", "second line"] },
      { name: "Chorus", singers: ["NIKA NIKA", "IARA IARA"], language: "yo", lines: ["okan, eji, eta"], meaning: ["one, two, three"] },
    ],
    dance8Cue: "one repeatable move, in plain words",
  };
}
