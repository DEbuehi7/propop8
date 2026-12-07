/** Dance8 Atlas LOD-0 (canon D8-26 to D8-32). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { ATLAS_EXPRESSIONS, ATLAS_IR, ATLAS_NODES, ATLAS_ROUTES, ATLAS_DIMENSIONS, ATLAS_MODES, ATLAS_LEGACY_SCENES, KIRTLED_MOVE_TABLE } from "../../lib/canon/vocab";
import { checkProfileEntry, checkRoute, performable, registryIntegrity, usableAsFact } from "../../lib/dance8/atlas";

test("atlas: registry is whole and every route is three registered nodes", () => {
  assert.deepEqual(registryIntegrity(), { ok: true, problems: [] });
  assert.equal(ATLAS_NODES.length, 16);
  assert.equal(ATLAS_ROUTES.length, 6);
  assert.deepEqual(ATLAS_ROUTES[0].nodes, ["NG-BENIN-CITY", "BJ-BENIN", "NG-LAGOS"]);
});

test("atlas: only Benin City carries an expression until the map sets the rest", () => {
  assert.deepEqual(ATLAS_NODES.filter((n) => n.expression).map((n) => [n.id, n.expression]), [["NG-BENIN-CITY", "KA"]]);
  assert.equal(ATLAS_NODES.find((n) => n.id === "BJ-BENIN")!.level, "country");
});

test("atlas: the five words are the Kirtled move words, IR is not a note", () => {
  const moveWords = new Set((KIRTLED_MOVE_TABLE as readonly { word: string }[]).map((m) => m.word));
  for (const x of ATLAS_EXPRESSIONS) assert.ok(moveWords.has(x.word), x.word);
  assert.deepEqual(ATLAS_EXPRESSIONS.map((x) => x.word), ["KA", "RA", "LA", "TI", "DO"]);
  assert.equal(ATLAS_IR.isNote, false);
  assert.ok(!moveWords.has("IR"));
});

test("atlas: counts the canon states", () => {
  assert.equal(ATLAS_DIMENSIONS.length, 8);
  assert.equal(ATLAS_MODES.length, 3);
  assert.equal(ATLAS_LEGACY_SCENES.at(-1)!.to, 46);
  for (let i = 1; i < ATLAS_LEGACY_SCENES.length; i++) assert.equal(ATLAS_LEGACY_SCENES[i].from, ATLAS_LEGACY_SCENES[i - 1].to);
});

test("atlas: routes need three distinct known nodes", () => {
  assert.equal(checkRoute(["NG-BENIN-CITY", "NG-LAGOS", "US-LOS-ANGELES"]).ok, true);
  assert.equal(checkRoute(["NG-BENIN-CITY", "NG-LAGOS"]).ok, false);
  assert.equal(checkRoute(["NG-LAGOS", "NG-LAGOS", "BJ-BENIN"]).ok, false);
  assert.equal(checkRoute(["NG-LAGOS", "BJ-BENIN", "XX-NOWHERE"]).ok, false);
});

test("atlas: cultural entries need provenance, and only reviewed ones count as fact", () => {
  const e = { dimension: 6, text: "Edo court music tradition", provenance: [{ source: "named archive", permission: null }], reviewStatus: "pending" as const, reviewer: null };
  assert.equal(checkProfileEntry(e).ok, true);
  assert.equal(usableAsFact(e), false);
  assert.equal(checkProfileEntry({ ...e, provenance: [] }).ok, false);
  assert.equal(checkProfileEntry({ ...e, reviewStatus: "reviewed" }).ok, false);
  assert.equal(usableAsFact({ ...e, reviewStatus: "reviewed", reviewer: "owner" }), true);
});

test("atlas: perform plays only events both validators passed", () => {
  const r = performable([{ id: "a", kirtledValid: true, dance8Valid: true }, { id: "b", kirtledValid: false, dance8Valid: true }]);
  assert.deepEqual(r.play.map((e) => e.id), ["a"]);
  assert.deepEqual(r.held, ["b"]);
});
