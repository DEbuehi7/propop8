/**
 * Pure AI v1: the command line, run as a separate process with no provider
 * keys. The manual bridge (prompt -> import -> export) never touches the
 * network.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { goodSpec, tmp } from "./fixtures";

const ROOT = join(__dirname, "..", "..");

function pure(args: string[], home: string) {
  const env: NodeJS.ProcessEnv = { ...process.env, PURE_HOME: home };
  for (const k of ["ANTHROPIC_API_KEY", "OPENAI_API_KEY", "GEMINI_API_KEY", "PURE_ALLOW_PAID", "PURE_MONTHLY_CAP_USD"]) delete env[k];
  // A dead proxy: if any command tried the network, it would fail loudly.
  Object.assign(env, { HTTPS_PROXY: "http://127.0.0.1:9", HTTP_PROXY: "http://127.0.0.1:9", NO_PROXY: "" });
  const r = spawnSync("npx", ["--yes", "tsx", "scripts/pure/cli.ts", ...args], { cwd: ROOT, env, encoding: "utf8", timeout: 120_000 });
  return { code: r.status, out: (r.stdout ?? "") + (r.stderr ?? "") };
}

test("cli: status runs with no keys and shows nothing secret", () => {
  const r = pure(["status"], tmp("status"));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /paid calls: off · monthly cap: \$0/);
  assert.match(r.out, /claude +key ANTHROPIC_API_KEY: not set/);
  assert.match(r.out, /openai +key OPENAI_API_KEY: not set/);
  assert.match(r.out, /gemini +key GEMINI_API_KEY: not set/);
  assert.doesNotMatch(r.out, /waiting for Daniel/, "every artist field is answered");
});

test("cli: spec is refused with no key and nothing is spent", () => {
  const home = tmp("spec");
  const r = pure(["spec", "EDO EDO BOY in Lagos, 1935", "--provider", "claude"], home);
  assert.equal(r.code, 1);
  assert.match(r.out, /set ANTHROPIC_API_KEY in your shell first/);
});

test("cli: the manual bridge works end to end offline", () => {
  const home = tmp("bridge");
  const p = pure(["prompt", "EDO EDO BOY and the Trio in Lagos, 1935", "--artist", "edo", "--ref", "Fela Kuti", "--name", "lagos"], home);
  assert.equal(p.code, 0, p.out);
  const promptText = readFileSync(join(home, "prompts", "lagos.prompt.md"), "utf8");
  assert.match(promptText, /EDO EDO BOY, NIKA NIKA, IARA IARA/);
  assert.match(promptText, /arm A: C, Am, A, F#m, F#, Ebm, Eb, Cm/);

  // The reply a person would paste back from a subscription app.
  const reply = join(home, "reply.json");
  writeFileSync(reply, JSON.stringify(goodSpec(), null, 2));
  const i = pure(["import", reply, "--request", join(home, "prompts", "lagos.request.json")], home);
  assert.equal(i.code, 0, i.out);
  assert.match(i.out, /evidence: canonical/);
  assert.match(i.out, /PASS kirtled/);
  const record = join(home, "specs", readdirSync(join(home, "specs"))[0]);

  const s = pure(["export", record, "--to", "suno"], home);
  assert.equal(s.code, 0, s.out);
  assert.match(s.out, /TITLE\nLagos Lanterns/);
  const d8 = join(home, "lagos.dance8.json");
  const d = pure(["export", record, "--to", "dance8", "--out", d8], home);
  assert.equal(d.code, 0, d.out);
  assert.equal(JSON.parse(readFileSync(d8, "utf8")).bpm, 96);
});

test("cli: a reply that breaks a rule is saved as not canonical and exits 1", () => {
  const home = tmp("badreply");
  const reply = join(home, "reply.json");
  writeFileSync(reply, JSON.stringify({ ...goodSpec(), loop: ["Am", "F#", "Am"] }));
  const r = pure(["import", reply], home);
  assert.equal(r.code, 1);
  assert.match(r.out, /FAIL kirtled \(not_neighbours\)/);
  assert.match(r.out, /request was taken from the reply itself/);
});
