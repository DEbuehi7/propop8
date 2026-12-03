// lib/pure/export.ts
//
// Turns a canonical SongSpec into things Daniel can use today. Exporting is
// evidence level "exported" only: it says nothing about the audio Suno will
// make or whether a Dance8 performance runs.

import { loopArms } from "./checks";
import type { SpecRecord } from "./engine";
import type { SongSpec } from "./spec";

export const DANCE8_EXPORT_SCHEMA = 1 as const;

function requireCanonical(rec: SpecRecord): SongSpec {
  if (rec.evidence !== "canonical" || !rec.spec) throw new Error(`only a canonical spec can be exported (this one is "${rec.evidence}")`);
  return rec.spec;
}

/** Title, style and lyrics blocks to paste into Suno. Meanings stay out of the lyrics. */
export function toSuno(rec: SpecRecord): string {
  const s = requireCanonical(rec);
  const lyrics = s.sections.map((sec) => [`[${sec.name}: ${sec.singers.join(", ")}]`, ...sec.lines].join("\n")).join("\n\n");
  const meanings = s.sections.filter((sec) => sec.language !== "en" && sec.meaning)
    .map((sec) => `${sec.name} (${sec.language}): ${sec.meaning!.join(" / ")}`);
  return [
    "TITLE", s.title, "",
    "STYLE", s.style, "",
    "EXCLUDE", "explicit lyrics, profanity, heavy autotune", "",
    "LYRICS", lyrics, "",
    "MEANINGS (for you; don't paste into Suno)", meanings.length ? meanings.join("\n") : "none", "",
    "Exported prompt only: the audio Suno makes is not checked against this spec.",
  ].join("\n");
}

/**
 * A reference file for Dance8: tempo, meter, section order and the KIRTLED
 * loop. It changes nothing in Dance8, and timings must still be measured
 * from the real recording before Dance8 uses them.
 */
export function toDance8(rec: SpecRecord) {
  const s = requireCanonical(rec);
  return {
    schema: DANCE8_EXPORT_SCHEMA,
    kind: "pure-ai-spec-reference",
    title: s.title,
    family: s.family,
    ensemble: s.ensemble,
    embodiment: s.embodiment,
    bpm: s.bpm,
    meter: s.meter,
    sections: s.sections.map((sec) => ({ name: sec.name, singers: sec.singers })),
    kirtledLoop: s.loop,
    kirtledArms: loopArms(s),
    voices: s.voices,
    dance8Cue: s.dance8Cue,
    provenance: { canonHash: rec.provenance.canonHash, requestHash: rec.provenance.requestHash, rulesVersion: rec.provenance.rulesVersion },
    status: "reference only: not timed to a recording, and no Dance8 performance has run",
  };
}
