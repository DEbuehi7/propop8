/** Laugh8 canon: the D.A.S.H. face rig and the public manifest. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DERIVED_LETTERS, SHEET_LETTERS, VISEMES, cuesFromWords, eyes, isBlinking, mouthAt, previewWords, tiles, wordVisemes, type Viseme } from "../lib/laugh8/rig";

const key = (r: { x: number; y: number; w: number; h: number }) => [r.x, r.y, r.w, r.h].join();

test("six tiles in every shape; rest shows exactly three dashes", () => {
  for (const v of Object.keys(VISEMES) as Viseme[]) assert.equal(tiles(v).length, 6, v);
  assert.equal(new Set(tiles("REST").map(key)).size, 3);
  for (const v of ["AI", "EH", "O", "U", "ST"] as Viseme[]) assert.equal(new Set(tiles(v).map(key)).size, 6, v);
});

test("open rows never touch and tiles stay in their column", () => {
  for (const [v, s] of Object.entries(VISEMES)) {
    if (v !== "REST") assert.ok(s.top + s.h < s.bottom, v);
    assert.ok(s.x[0] + s.w[0] < s.x[1] && s.x[1] + s.w[1] < s.x[2], v);
  }
});

test("sheet letters and derived letters cover the alphabet without overlap", () => {
  const all = [...Object.keys(SHEET_LETTERS), ...Object.keys(DERIVED_LETTERS)];
  assert.equal(all.length, 26);
  assert.equal(new Set(all).size, 26);
  assert.deepEqual(wordVisemes("Boom!"), ["REST", "U", "REST"]);
  assert.deepEqual(wordVisemes("123"), []);
});

test("a spoken line always has six finite tiles and ends at rest", () => {
  const words = previewWords("That feature is on our roadmap, boss. 99 percent!");
  const cues = cuesFromWords(words);
  const end = words[words.length - 1].end;
  for (let t = 0; t <= end + 1; t += 1 / 60) {
    const m = mouthAt(cues, t);
    assert.equal(m.length, 6);
    assert.ok(m.every((r) => Object.values(r).every(Number.isFinite) && r.w > 0 && r.h > 0));
  }
  assert.deepEqual(mouthAt(cues, end + 1), tiles("REST"));
  assert.deepEqual(mouthAt(cues, 0), tiles("REST"));
});

test("bad timings are refused, not repaired", () => {
  assert.throws(() => cuesFromWords([{ text: "no", start: 1, end: 1 }]));
  assert.throws(() => cuesFromWords([{ text: "a", start: 0, end: 1 }, { text: "b", start: 0.5, end: 2 }]));
});

test("eyes are square, pupils stay inside, a blink hides them", () => {
  for (const look of ["left", "right", "up"] as const) {
    const e = eyes(look);
    e.whites.forEach((w, i) => {
      assert.equal(w.w, w.h);
      const p = e.pupils[i];
      assert.ok(p.x > w.x && p.y > w.y && p.x + p.w < w.x + w.w && p.y + p.h < w.y + w.h, look);
    });
  }
  assert.equal(eyes("up", true).pupils.length, 0);
  assert.equal(isBlinking(0), false);
  assert.equal(isBlinking(3.39), true);
  assert.equal(isBlinking(3.45), false);
});

test("manifest: ids are unique, hashes are real, open conflicts are listed", () => {
  const m = JSON.parse(readFileSync("canon/laugh8/manifest.json", "utf8"));
  assert.equal(m.version, "1.2.0");
  assert.equal(m.characters.length, 18);
  assert.equal(m.locations.length, 20);
  assert.equal(m.scenes.length, 7);
  for (const list of [m.characters, m.locations, m.scenes]) assert.equal(new Set(list.map((x: { id: string }) => x.id)).size, list.length);
  for (const s of [...m.scenes, ...m.sheets, ...m.cards, ...m.boards, m.sourceManifest]) assert.match(s.sha256, /^[0-9a-f]{64}$/);
  const ids = new Set(m.characters.map((c: { id: string }) => c.id));
  for (const s of m.scenes) for (const c of s.characters) assert.ok(ids.has(c), c);
  const sources = new Set([...m.scenes, ...m.sheets, ...m.cards].map((x: { id: string }) => x.id));
  for (const c of m.characters) {
    assert.ok(c.master === null || sources.has(c.master), c.id);
    const scene = [...m.scenes, ...m.cards].find((s: { id: string }) => s.id === c.master);
    if (scene) assert.ok(scene.characters.includes(c.id), `${c.id} is not in its own master scene`);
  }
  for (const x of m.continuityExceptions) assert.notEqual(m.characters.find((c: { id: string }) => c.id === x.character).master, x.scene);
  assert.deepEqual(m.characters.filter((c: { master: string | null }) => c.master === null).map((c: { id: string }) => c.id), ["update"]);
  assert.deepEqual(m.boards.flatMap((b: { readingOrder: string[] }) => b.readingOrder), m.locations.map((l: { id: string }) => l.id));
  for (const l of m.locations) {
    const scene = m.scenes.find((s: { atlas?: string }) => s.atlas === l.id);
    const board = m.boards.find((b: { readingOrder: string[] }) => b.readingOrder.includes(l.id));
    assert.equal(l.master, scene ? scene.id : board.id, l.id);
  }
  for (const [state, shape] of Object.entries(m.rig.sourceStates)) assert.ok(shape === null || (shape as string) in VISEMES, state);
  assert.ok(m.openDecisions.length > 0);
});
