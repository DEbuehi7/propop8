/**
 * Pure AI v1: the live spec flow and the shared validation path, against a
 * fake fetch only. Nothing here reaches the network.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Budget, BudgetError } from "../../lib/pure/budget";
import { canonHash, validateReply } from "../../lib/pure/engine";
import { toDance8, toSuno } from "../../lib/pure/export";
import { liveSpec } from "../../lib/pure/live";
import { lyria } from "../../lib/pure/music";
import { PROVIDERS, ProviderError } from "../../lib/pure/providers";
import { loadBlockedNames, loadRegistry } from "../../lib/pure/registry";
import { CTX, fakeFetch, goodSpec, replies, tmp } from "./fixtures";

const reg = loadRegistry();
const blocked = loadBlockedNames();
const text = JSON.stringify(goodSpec());
const KEY = "test-key";
const open = (home: string) => new Budget(home, { allowPaid: true, monthlyCapUsd: 1 });

test("live: refused before any request when paid calls are off", async () => {
  const home = tmp("off");
  const { f, calls } = fakeFetch(200, replies(text).claude);
  await assert.rejects(
    liveSpec({ ctx: CTX, provider: PROVIDERS.claude, key: KEY, fetch: f, budget: new Budget(home, { allowPaid: false, monthlyCapUsd: 0 }), home, reg, blocked }),
    (e: unknown) => e instanceof BudgetError && e.code === "paid_disabled",
  );
  assert.equal(calls.length, 0);
});

test("live: refused before any request for a model with no verified price", async () => {
  const home = tmp("noprice");
  const { f, calls } = fakeFetch(200, replies(text).openai);
  await assert.rejects(liveSpec({ ctx: CTX, provider: PROVIDERS.openai, model: "gpt-unknown", key: KEY, fetch: f, budget: open(home), home, reg, blocked }), (e: unknown) => e instanceof BudgetError && e.code === "price_unknown");
  assert.equal(calls.length, 0);
});

test("live: one call, cost settled, canonical record saved, then reused without paying again", async () => {
  for (const name of ["claude", "openai", "gemini"] as const) {
    const home = tmp(`ok-${name}`);
    const budget = open(home);
    const { f, calls } = fakeFetch(200, replies(text)[name]);
    const first = await liveSpec({ ctx: CTX, provider: PROVIDERS[name], key: KEY, fetch: f, budget, home, reg, blocked });
    assert.equal(first.reused, false);
    assert.equal(first.record.evidence, "canonical", `${name}: ${first.record.errors.join("; ")}`);
    assert.equal(first.record.provenance.source.kind, "api");
    assert.equal(first.record.provenance.canonHash, canonHash());
    const spent = await budget.spentThisMonth();
    assert.ok(spent > 0 && spent < 0.05, `${name}: settled at the reported cost, ${spent}`);
    const again = await liveSpec({ ctx: CTX, provider: PROVIDERS[name], key: KEY, fetch: f, budget, home, reg, blocked });
    assert.equal(again.reused, true);
    assert.equal(calls.length, 1, `${name}: the identical request was paid twice`);
    assert.equal(await budget.spentThisMonth(), spent);
  }
});

test("live: a failed call is not retried, not handed to another provider, and keeps its reservation", async () => {
  const home = tmp("fail");
  const budget = open(home);
  const bad = fakeFetch(500, { error: { message: "server error" } });
  const other = fakeFetch(200, replies(text).openai);
  await assert.rejects(liveSpec({ ctx: CTX, provider: PROVIDERS.claude, key: KEY, fetch: bad.f, budget, home, reg, blocked }), (e: unknown) => e instanceof ProviderError && e.sent);
  assert.equal(bad.calls.length, 1);
  assert.equal(other.calls.length, 0);
  assert.ok((await budget.spentThisMonth()) > 0, "an unclear outcome keeps its worst-case reservation");
});

test("live: a missing key stops before anything is reserved", async () => {
  const home = tmp("nokey");
  const budget = open(home);
  const { f, calls } = fakeFetch(200, {});
  await assert.rejects(liveSpec({ ctx: CTX, provider: PROVIDERS.gemini, key: undefined, fetch: f, budget, home, reg, blocked }), /GEMINI_API_KEY/);
  assert.equal(calls.length, 0);
  assert.equal(await budget.spentThisMonth(), 0);
});

test("validation: a pasted reply and an API reply go through the identical checks", async () => {
  const home = tmp("same");
  const { f } = fakeFetch(200, replies("```json\n" + text + "\n```").claude);
  const api = await liveSpec({ ctx: CTX, provider: PROVIDERS.claude, key: KEY, fetch: f, budget: open(home), home, reg, blocked });
  const manual = validateReply("Here you go:\n" + text, CTX, reg, blocked, { kind: "manual", file: "reply.json" });
  assert.equal(manual.evidence, api.record.evidence);
  assert.deepEqual(manual.checks, api.record.checks);
  assert.equal(manual.provenance.requestHash, api.record.provenance.requestHash);
});

test("validation: bad replies are rejected, and the request this code wrote wins over the reply", () => {
  const src = { kind: "manual" as const, file: "r.json" };
  assert.equal(validateReply("not json at all", CTX, reg, blocked, src).evidence, "invalid");
  const changed = validateReply(JSON.stringify({ ...goodSpec(), family: "stuttr" }), CTX, reg, blocked, src);
  assert.equal(changed.evidence, "invalid");
  assert.ok(changed.errors[0].includes("family"));
  const leaky = validateReply(JSON.stringify({ ...goodSpec(), title: "Fela Kuti Lives" }), CTX, reg, blocked, src);
  assert.equal(leaky.evidence, "structural", "well-formed but fails the rights screen");
  const noCtx = validateReply(text, null, reg, blocked, src);
  assert.equal(noCtx.provenance.requestFrom, "reply");
  assert.ok(noCtx.notes.some((n) => n.includes("does not prove")), "the rights screen says what it can't prove");
});

test("export: only canonical specs export; the exports claim nothing about audio or performance", () => {
  const rec = validateReply(text, CTX, reg, blocked, { kind: "manual", file: "r.json" });
  const suno = toSuno(rec);
  assert.ok(suno.includes("[Verse 1: EDO EDO BOY]"));
  assert.ok(suno.includes("not checked against this spec"));
  assert.ok(!suno.split("MEANINGS")[0].includes("One, two, three"), "meanings stay out of the lyrics");
  const d8 = toDance8(rec);
  assert.deepEqual(d8.kirtledLoop, ["Am", "C", "Am", "A", "Am"]);
  assert.match(d8.status, /no Dance8 performance has run/);
  const structural = validateReply(JSON.stringify({ ...goodSpec(), title: "Fela Kuti Lives" }), CTX, reg, blocked, { kind: "manual", file: "r.json" });
  assert.throws(() => toSuno(structural), /only a canonical spec/);
});

test("music: audio generation is off in v1", async () => {
  await assert.rejects(lyria.renderAudio(goodSpec()), /not enabled/);
});

test("v1 leaves Dance8's policy thresholds untouched", () => {
  const policy = JSON.parse(readFileSync(`${__dirname}/../../fixtures/policy-v1.json`, "utf8"));
  assert.deepEqual([policy.executeMin, policy.deferMin, policy.escalateMin], [0.7, 0.45, 0.2]);
});

test("prompt: an undefined artist field is never passed to a model as a placeholder", async () => {
  const { buildPrompt } = await import("../../lib/pure/engine");
  const pending = { ...reg, families: reg.families.map((f) => (f.id === "teho" ? { ...f, voice: "TODO: Daniel to confirm", style: "TODO: Daniel to confirm" } : f)) };
  const { user } = buildPrompt({ request: "a 1935 blues", family: "teho", ensemble: "solo", embodiment: "human", references: [] }, pending);
  assert.ok(!/TODO/.test(user));
  assert.match(user, /Voice: not yet defined by the owner/);
});
