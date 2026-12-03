// lib/pure/checks.ts
//
// Deterministic checks on a SongSpec. No AI is involved, and no model reply
// can switch one off. Each check returns pass or fail with a reason code.
//
//   kirtled   the loop obeys the Neighbour Step rule, through the existing
//             Dance8 harmony code (lib/dance8/harmony): every chord is one
//             KIRTLED triangle, each change crosses one shared side (one voice
//             moves by a step, the other two hold) and the loop comes home.
//             The rule is about the three harmony VOICES; a voice may be
//             doubled by several singers or carried by an instrument.
//   identity  family, ensemble and embodiment exist; every singer named is in
//             the ensemble (or is an instrument).
//   rights    no blocked or referenced real-artist name appears in the song.
//             A SCREEN ONLY: it does not prove originality, licensing or
//             legal clearance.
//   format    style under 1,000 characters, tempo in range, a meaning for
//             every non-English line.

import { armOf } from "../dance8/harmony/arms";
import { readChord } from "../dance8/harmony/chords";
import { sideBetween, sameTriad, triadName } from "../dance8/harmony/lattice";
import type { Triad } from "../dance8/contracts/harmony";
import { family, resolveEmbodiment, type Registry } from "./registry";
import type { SongSpec } from "./spec";

export type CheckName = "kirtled" | "identity" | "rights" | "format";

export interface CheckResult {
  check: CheckName;
  pass: boolean;
  /** Stable reason codes, e.g. "ok", "not_a_triangle", "unknown_singer". */
  codes: string[];
  detail: string[];
}

export const STYLE_MAX = 1000;
export const BPM_MIN = 40;
export const BPM_MAX = 220;
/** Words allowed in a voice's sungBy besides singers, for instrument-carried voices. */
export const INSTRUMENT_PREFIX = "instrument:";
export const RIGHTS_DISCLAIMER =
  "The name screen only checks for listed names. It does not prove the song is original, licensed or legally clear.";

const result = (check: CheckName, problems: { code: string; detail: string }[]): CheckResult => ({
  check,
  pass: problems.length === 0,
  codes: problems.length ? [...new Set(problems.map((p) => p.code))] : ["ok"],
  detail: problems.map((p) => p.detail),
});

export function checkKirtled(spec: SongSpec): CheckResult {
  const problems: { code: string; detail: string }[] = [];
  const triads: (Triad | null)[] = spec.loop.map((sym) => {
    const r = readChord(sym);
    if (r.status === "verified" && r.lit.length === 1) return r.lit[0];
    problems.push({ code: "not_a_triangle", detail: `${sym}: v1 accepts plain major or minor triads only (${r.note})` });
    return null;
  });
  if (spec.loop.length < 3) problems.push({ code: "loop_too_short", detail: "a loop needs at least two changes (three chords, first repeated last)" });
  const first = triads[0];
  const last = triads[triads.length - 1];
  if (first && last && !sameTriad(first, last)) problems.push({ code: "loop_not_closed", detail: `the loop starts on ${triadName(first)} but ends on ${triadName(last)}` });
  for (let i = 1; i < triads.length; i++) {
    const a = triads[i - 1];
    const b = triads[i];
    if (!a || !b) continue;
    if (sameTriad(a, b)) problems.push({ code: "repeated_chord", detail: `change ${i}: ${triadName(a)} to itself is not a move` });
    else if (sideBetween(a, b) === null) problems.push({ code: "not_neighbours", detail: `change ${i}: ${triadName(a)} to ${triadName(b)} moves more than one voice` });
  }
  const voices = new Set(spec.voices.map((v) => v.voice));
  if (voices.size !== 3 || spec.voices.length !== 3) problems.push({ code: "voices_incomplete", detail: "name exactly one entry each for the low, middle and high voices" });
  return result("kirtled", problems);
}

/** Which KIRTLED arm each loop chord sits on (information, not a rule). */
export function loopArms(spec: SongSpec): string[] {
  return spec.loop.map((sym) => {
    const r = readChord(sym);
    return r.status === "verified" && r.lit.length === 1 ? armOf(r.lit[0]) : "?";
  });
}

export function checkIdentity(spec: SongSpec, reg: Registry): CheckResult {
  const problems: { code: string; detail: string }[] = [];
  const fam = family(reg, spec.family);
  if (!fam) return result("identity", [{ code: "unknown_family", detail: `no artist family "${spec.family}"` }]);
  if (!resolveEmbodiment(reg, spec.family, spec.embodiment)) {
    problems.push({ code: "unknown_embodiment", detail: `"${spec.embodiment}" is not an embodiment in the registry (${reg.embodiments.map((e) => e.id).join(", ")})` });
  }
  const members = fam.ensembles[spec.ensemble];
  if (!members) {
    problems.push({ code: "unknown_ensemble", detail: `${fam.name} has no "${spec.ensemble}" (${Object.keys(fam.ensembles).join(", ")})` });
    return result("identity", problems);
  }
  const ok = (name: string) => members.includes(name) || name.startsWith(INSTRUMENT_PREFIX);
  const dancers = fam.dancers ?? [];
  for (const s of spec.sections) for (const n of s.singers) {
    if (dancers.includes(n)) problems.push({ code: "dancer_cannot_sing", detail: `${s.name}: ${n} dances in ${fam.name}'s world but never sings` });
    else if (!members.includes(n)) problems.push({ code: "unknown_singer", detail: `${s.name}: "${n}" is not in ${fam.name}'s ${spec.ensemble}` });
  }
  for (const v of spec.voices) for (const n of v.sungBy) {
    if (dancers.includes(n)) problems.push({ code: "dancer_cannot_sing", detail: `${v.voice} voice: ${n} dances but never sings` });
    else if (!ok(n)) problems.push({ code: "unknown_singer", detail: `${v.voice} voice: "${n}" is not in the ${spec.ensemble} (instruments are written "${INSTRUMENT_PREFIX}kora")` });
  }
  return result("identity", problems);
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Every place a name could leak into the song itself. The request and references are not the song. */
function songText(spec: SongSpec): string[] {
  return [spec.title, spec.style, spec.dance8Cue, ...spec.traits, ...spec.voices.flatMap((v) => v.sungBy), ...spec.sections.flatMap((s) => [s.name, ...s.singers, ...s.lines])];
}

export function checkRights(spec: SongSpec, blocked: string[]): CheckResult {
  const names = [...new Set([...blocked, ...spec.references].map((n) => n.trim()).filter((n) => n.length > 1))];
  const problems: { code: string; detail: string }[] = [];
  const text = songText(spec).map(norm);
  for (const name of names) {
    const re = new RegExp(`(^|[^a-z0-9])${escapeRe(norm(name))}($|[^a-z0-9])`);
    if (text.some((t) => re.test(t))) problems.push({ code: "real_artist_named", detail: `"${name}" appears in the song; describe traits instead` });
  }
  return result("rights", problems);
}

export function checkFormat(spec: SongSpec): CheckResult {
  const problems: { code: string; detail: string }[] = [];
  if (spec.style.length > STYLE_MAX) problems.push({ code: "style_too_long", detail: `style is ${spec.style.length} characters; the limit is ${STYLE_MAX}` });
  if (spec.bpm < BPM_MIN || spec.bpm > BPM_MAX) problems.push({ code: "bpm_out_of_range", detail: `bpm ${spec.bpm} is outside ${BPM_MIN}-${BPM_MAX}` });
  for (const s of spec.sections) {
    if (s.language === "en") continue;
    if (!s.meaning || s.meaning.length !== s.lines.length) problems.push({ code: "missing_translation", detail: `${s.name} (${s.language}): give one meaning per line` });
  }
  return result("format", problems);
}

export function runChecks(spec: SongSpec, reg: Registry, blocked: string[]): CheckResult[] {
  return [checkKirtled(spec), checkIdentity(spec, reg), checkRights(spec, blocked), checkFormat(spec)];
}
