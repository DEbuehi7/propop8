/**
 * The local Dance8 studio (lib/dance8/studio.ts, app/dance8): off outside
 * `next dev`, reads only the song's own Dance8 folders, refuses any path
 * that could leave them.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listSongs, mediaPath, songSummary, studioEnabled, barsOf } from "../lib/dance8/studio";

function library() {
  const root = mkdtempSync(join(tmpdir(), "d8studio-"));
  const d = join(root, "edo", "dance8");
  mkdirSync(join(d, "clips"), { recursive: true });
  mkdirSync(join(d, "renders"), { recursive: true });
  mkdirSync(join(d, "kirtled", "siren-edo", "out"), { recursive: true });
  writeFileSync(join(d, "edo.cuemap.json"), JSON.stringify({
    aspect: "16:9", approvalStatus: "draft", tempo: [{ startBar: 0, bpm: 117.5, beatsPerBar: 4 }],
    cues: [{ id: "intro", section: "intro", startBar: 0, endBar: 8 }, { id: "chorus-1", section: "chorus", startBar: 8, endBar: 24 }],
  }));
  writeFileSync(join(d, "edo.clips.json"), JSON.stringify({ version: 1, clips: [
    { id: "a", file: "a.mp4", approvalStatus: "draft" }, { id: "b", file: "missing.mp4", approvalStatus: "approved" }] }));
  writeFileSync(join(d, "clips", "a.mp4"), "x");
  writeFileSync(join(d, "renders", "draft.mp4"), "x");
  writeFileSync(join(d, "kirtled", "siren-edo", "out", "Siren.mp4"), "x");
  writeFileSync(join(root, "secret.mp4"), "x");
  mkdirSync(join(root, "notes"));                      // no dance8 folder: not listed
  return root;
}

test("studio is off unless DANCE8_STUDIO=local under next dev", () => {
  assert.equal(studioEnabled({ DANCE8_STUDIO: "local", NODE_ENV: "development" }), true);
  assert.equal(studioEnabled({ DANCE8_STUDIO: "local", NODE_ENV: "production" }), false);
  assert.equal(studioEnabled({ NODE_ENV: "development" }), false);
  assert.equal(studioEnabled({ DANCE8_STUDIO: "yes", NODE_ENV: "development" }), false);
});

test("lists planned songs and summarises one", () => {
  const lib = library();
  assert.deepEqual(listSongs(lib), [{ id: "edo", planned: true, clips: 2, renders: 1 }]);
  const s = songSummary(lib, "edo");
  assert.equal(s.bpm, 117.5);
  assert.equal(barsOf(s.cuemap), 24);
  assert.deepEqual(s.clips.map((c) => c.hasFile), [true, false]);
  assert.deepEqual(s.renders.map((r) => r.name), ["draft.mp4"]);
  assert.deepEqual(s.splits.map((r) => r.name), ["siren-edo/Siren.mp4"]);
  assert.throws(() => songSummary(lib, "../etc"));
});

test("media paths stay inside the song's clips, renders and take outputs", () => {
  const lib = library();
  assert.ok(mediaPath(lib, "edo", "clip", "a.mp4"));
  assert.ok(mediaPath(lib, "edo", "render", "draft.mp4"));
  assert.ok(mediaPath(lib, "edo", "split", "siren-edo/Siren.mp4"));
  for (const [song, kind, name] of [
    ["edo", "clip", "../renders/draft.mp4"], ["edo", "clip", "../../../secret.mp4"], ["..", "clip", "a.mp4"],
    ["edo", "split", "../out/Siren.mp4"], ["edo", "split", "siren-edo/../x.mp4"], ["edo", "clip", "edo.clips.json"],
    ["edo", "analysis", "a.mp4"], ["edo", "clip", "nope.mp4"], ["edo", "clip", "/etc/passwd.mp4"],
  ]) assert.equal(mediaPath(lib, song, kind, name), null, `${song} ${kind} ${name}`);
});

test("a link inside clips cannot lead outside the song's Dance8 folder", () => {
  const lib = library();
  const outside = mkdtempSync(join(tmpdir(), "d8outside-"));
  writeFileSync(join(outside, "x.mp4"), "x");
  symlinkSync(join(outside, "x.mp4"), join(lib, "edo", "dance8", "clips", "out.mp4"));
  symlinkSync(join(lib, "secret.mp4"), join(lib, "edo", "dance8", "clips", "up.mp4"));
  assert.equal(mediaPath(lib, "edo", "clip", "out.mp4"), null);
  assert.equal(mediaPath(lib, "edo", "clip", "up.mp4"), null);
});

test("pages and route need the admin session and the studio flag, and never index", () => {
  assert.match(readFileSync(join(__dirname, "..", "proxy.ts"), "utf8"), /matcher: \["\/admin\/:path\*"\]/);
  assert.match(readFileSync(join(__dirname, "..", "app/admin/dance8/actions.ts"), "utf8"), /verifySessionCookie/);
  for (const f of ["app/admin/dance8/page.tsx", "app/admin/dance8/[song]/page.tsx"]) {
    const src = readFileSync(join(__dirname, "..", f), "utf8");
    assert.match(src, /if \(!studioEnabled\(\)\) notFound\(\)/);
    assert.match(src, /index: false/);
  }
  assert.match(readFileSync(join(__dirname, "..", "app/api/dance8/media/route.ts"), "utf8"), /if \(!studioEnabled\(\)\) return new Response\('Not found', \{ status: 404 \}\)/);
  assert.match(readFileSync(join(__dirname, "..", "app/admin/dance8/actions.ts"), "utf8"), /if \(!studioEnabled\(\)\) return/);
  assert.ok(!readFileSync(join(__dirname, "..", "app/sitemap.ts"), "utf8").includes("dance8"));
});
