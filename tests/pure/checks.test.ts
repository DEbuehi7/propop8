/**
 * Pure AI v1: the SongSpec shape and the deterministic checks (KIRTLED,
 * identity, rights, format). No network, no AI.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { vocab } from "../../lib/canon";
import { checkFormat, checkIdentity, checkKirtled, checkRights, loopArms, runChecks } from "../../lib/pure/checks";
import { findEmbodiment, loadBlockedNames, loadRegistry, openTodos, resolveEmbodiment } from "../../lib/pure/registry";
import { parseSpec, specSkeleton } from "../../lib/pure/spec";
import { goodSpec } from "./fixtures";

const reg = loadRegistry();
const blocked = loadBlockedNames();

test("spec: a good spec parses and passes every check", () => {
  const { spec, errors } = parseSpec(goodSpec());
  assert.deepEqual(errors, []);
  const results = runChecks(spec!, reg, blocked);
  for (const r of results) assert.ok(r.pass, `${r.check}: ${r.detail.join("; ")}`);
});

test("spec: the skeleton shown to models is itself a valid shape", () => {
  assert.deepEqual(parseSpec(specSkeleton()).errors, []);
});

test("spec: bad JSON shapes are rejected with every problem listed", () => {
  assert.deepEqual(parseSpec("nope").errors, ["not a JSON object"]);
  const bad = { ...goodSpec(), bpm: "fast", family: "beyonce", sections: [] } as unknown;
  const { spec, errors } = parseSpec(bad);
  assert.equal(spec, null);
  assert.ok(errors.some((e) => e.startsWith("bpm")));
  assert.ok(errors.some((e) => e.startsWith("family")));
  assert.ok(errors.some((e) => e.startsWith("sections")));
});

test("kirtled: uses the Dance8 harmony code; non-neighbours, open loops and sevenths fail", () => {
  const s = goodSpec();
  assert.deepEqual(checkKirtled({ ...s, loop: ["Am", "F#", "Am"] }).codes, ["not_neighbours"]);
  assert.deepEqual(checkKirtled({ ...s, loop: ["Am", "C", "Em"] }).codes, ["loop_not_closed"]);
  assert.ok(checkKirtled({ ...s, loop: ["Am7", "C", "Am7"] }).codes.includes("not_a_triangle"));
  assert.ok(checkKirtled({ ...s, loop: ["Am", "Bdim", "Am"] }).codes.includes("not_a_triangle"));
  assert.deepEqual(checkKirtled({ ...s, loop: ["Am", "Am"] }).codes.sort(), ["loop_too_short", "repeated_chord"]);
  // The finale loop from the THREE BALLS trilogy crosses all three arms and passes.
  const finale = { ...s, loop: ["C", "Cm", "Ab", "Abm", "E", "Em", "C"] };
  assert.ok(checkKirtled(finale).pass);
  assert.deepEqual([...new Set(loopArms(finale))].sort(), ["A", "B", "C"]);
});

test("kirtled: the rule is about three voices, which several singers or an instrument may carry", () => {
  const s = goodSpec();
  assert.ok(checkKirtled(s).pass, "middle voice carried by NIKA NIKA and a kora");
  assert.deepEqual(checkKirtled({ ...s, voices: s.voices.slice(0, 2) }).codes, ["voices_incomplete"]);
});

test("identity: singers must belong to the ensemble; instruments are allowed in voices", () => {
  const s = goodSpec();
  assert.ok(checkIdentity(s, reg).pass);
  const outsider = { ...s, sections: [{ ...s.sections[0], singers: ["MEI MEI"] }] };
  assert.deepEqual(checkIdentity(outsider, reg).codes, ["unknown_singer"]);
  assert.ok(checkIdentity({ ...s, ensemble: "quad", voices: [{ voice: "low", sungBy: ["EDO EDO BOY"] }, { voice: "middle", sungBy: ["MEI MEI"] }, { voice: "high", sungBy: ["SOL SOL"] }], sections: [{ ...s.sections[0], singers: ["SOL SOL"] }] }, reg).pass);
  assert.deepEqual(checkIdentity({ ...s, ensemble: "octet" }, reg).codes, ["unknown_ensemble"]);
  assert.deepEqual(checkIdentity({ ...s, embodiment: "dragon" }, reg).codes, ["unknown_embodiment"]);
});

test("registry: exactly three families; the Trio matches canon; embodiments resolve to a parent", () => {
  assert.deepEqual(reg.families.map((f) => f.id), ["teho", "stuttr", "edo"]);
  const edo = reg.families.find((f) => f.id === "edo")!;
  assert.deepEqual(edo.ensembles.trio, vocab.KIRTLED_TRIO.map((m) => m.name), "trio must match lib/canon/vocab.ts KIRTLED_TRIO");
  assert.equal(edo.ensembles.solo[0], vocab.KIRTLED_PLAYER);
  for (const e of reg.embodiments) {
    for (const f of reg.families) assert.equal(resolveEmbodiment(reg, f.id, e.id)?.parent.id, f.id);
  }
  assert.equal(resolveEmbodiment(reg, "nobody", "cybernetic"), null, "no embodiment without a parent");
  assert.deepEqual(openTodos(reg), [], "every artist field is answered (owner, 3 Dec 2026)");
});

test("rights: a referenced or blocked real artist may be in the request but never in the song", () => {
  const s = goodSpec();
  assert.ok(checkRights(s, blocked).pass, "Fela Kuti is only a reference");
  const leaked = { ...s, style: s.style + ", in the style of Fela Kuti" };
  assert.deepEqual(checkRights(leaked, blocked).codes, ["real_artist_named"]);
  const lyric = { ...s, sections: [{ ...s.sections[0], lines: ["Tupac and Biggie on the corner"] }] };
  assert.equal(checkRights(lyric, blocked).detail.length, 2);
  const ref = { ...s, references: ["Sade"], title: "Sade Smooth" };
  assert.ok(!checkRights(ref, []).pass, "a request's own reference is screened too");
  assert.ok(checkRights({ ...s, title: "Biggie-sized Dreams" }, blocked).codes.includes("real_artist_named"));
});

test("format: style length, tempo range and translations of non-English lines", () => {
  const s = goodSpec();
  assert.ok(checkFormat(s).pass);
  assert.deepEqual(checkFormat({ ...s, style: "x".repeat(1001) }).codes, ["style_too_long"]);
  assert.deepEqual(checkFormat({ ...s, bpm: 400 }).codes, ["bpm_out_of_range"]);
  const noMeaning = { ...s, sections: [{ ...s.sections[1], meaning: undefined }] };
  assert.deepEqual(checkFormat(noMeaning).codes, ["missing_translation"]);
});

test("registry: the atlas labels are aliases of the seven embodiments, not new looks", () => {
  assert.equal(reg.embodiments.length, 7);
  assert.equal(findEmbodiment(reg, "Brick-form")?.id, "brick-built");
  assert.equal(findEmbodiment(reg, "fashion")?.id, "seamless-threads");
  assert.equal(findEmbodiment(reg, "architectural")?.id, "aim-b5r-facade");
  assert.equal(findEmbodiment(reg, "energy")?.id, "energy-paw");
  assert.equal(findEmbodiment(reg, "dragon"), null);
  assert.equal(resolveEmbodiment(reg, "stuttr", "brick-form")?.parent.id, "stuttr");
});

test("registry: the two Sovereigns dance in Stuttr's world and never sing; still exactly three families", () => {
  assert.equal(reg.families.length, 3);
  const stuttr = reg.families.find((f) => f.id === "stuttr")!;
  assert.deepEqual(stuttr.dancers, ["E.D.O. Sovereign", "White Sovereign"]);
  for (const f of reg.families) for (const n of f.dancers) {
    assert.ok(!Object.values(f.ensembles).flat().includes(n), `${n} must not be in a singing ensemble`);
  }
  const s = { ...goodSpec(), family: "stuttr" as const, ensemble: "solo", voices: [{ voice: "low" as const, sungBy: ["Stuttr"] }, { voice: "middle" as const, sungBy: ["instrument:bass"] }, { voice: "high" as const, sungBy: ["White Sovereign"] }], sections: [{ name: "Verse", singers: ["E.D.O. Sovereign"], language: "en", lines: ["x"] }] };
  const r = checkIdentity(s, reg);
  assert.deepEqual(r.codes, ["dancer_cannot_sing"]);
  assert.equal(r.detail.length, 2);
});

test("registry: ZĀRIYÀ sings in Stuttr's duo; nobody is in two families", () => {
  const stuttr = reg.families.find((f) => f.id === "stuttr")!;
  assert.deepEqual(stuttr.ensembles.duo, ["Stuttr", "ZĀRIYÀ"]);
  assert.equal(reg.families.find((f) => f.id === "teho")!.ensembles.duo, undefined);
  const owner = new Map<string, string>();
  for (const f of reg.families) for (const n of [...Object.values(f.ensembles).flat(), ...f.dancers]) {
    assert.ok(!owner.has(n) || owner.get(n) === f.id, `${n} is in ${owner.get(n)} and ${f.id}`);
    owner.set(n, f.id);
  }
  const s = { ...goodSpec(), family: "stuttr" as const, ensemble: "duo", voices: [{ voice: "low" as const, sungBy: ["Stuttr"] }, { voice: "middle" as const, sungBy: ["instrument:kora"] }, { voice: "high" as const, sungBy: ["ZĀRIYÀ"] }], sections: [{ name: "Verse", singers: ["ZĀRIYÀ"], language: "en", lines: ["x"] }] };
  assert.ok(checkIdentity(s, reg).pass);
});
