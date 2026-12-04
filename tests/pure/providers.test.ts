/**
 * Pure AI v1: the three provider adapters, against a fake fetch only.
 * The key goes only in a header, never in the URL, body, logs or errors;
 * a failure is never retried.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { callProvider, PROVIDERS, PROVIDER_NAMES, ProviderError, worstCaseUsd } from "../../lib/pure/providers";
import { fakeFetch, goodSpec, replies } from "./fixtures";

const KEY = "test-key-NEVER-PRINT-THIS-1234567890";
const text = JSON.stringify(goodSpec());

test("providers: each adapter sends one well-formed request with the key only in a header", async () => {
  const expectUrl = { claude: "https://api.anthropic.com/v1/messages", openai: "https://api.openai.com/v1/responses", gemini: "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent" };
  for (const name of PROVIDER_NAMES) {
    const p = PROVIDERS[name];
    const { f, calls } = fakeFetch(200, replies(text)[name]);
    const out = await callProvider(p, f, KEY, p.defaultModel, "system rules", "user request", 4000);
    assert.equal(calls.length, 1, name);
    assert.equal(calls[0].url, expectUrl[name], name);
    assert.ok(!calls[0].url.includes(KEY), `${name}: key in URL`);
    const body = String(calls[0].init?.body);
    assert.ok(!body.includes(KEY), `${name}: key in body`);
    assert.ok(JSON.stringify(calls[0].init?.headers).includes(KEY), `${name}: key missing from headers`);
    assert.equal(out.text, text, name);
    assert.equal(out.inputTokens, 2000, name);
    assert.equal(out.outputTokens, 900, `${name}: output includes Gemini's thinking tokens`);
    assert.ok(out.usd !== null && out.usd > 0, `${name}: cost from usage`);
    assert.equal(out.truncated, false);
    const sent = JSON.parse(body);
    if (name === "claude") assert.equal(sent.max_tokens, 4000);
    if (name === "openai") { assert.equal(sent.model, "gpt-6-luna"); assert.equal(sent.max_output_tokens, 4000); assert.equal(sent.text.format.type, "json_object"); assert.deepEqual(sent.reasoning, { effort: "low" }); }
    if (name === "gemini") { assert.equal(sent.generationConfig.maxOutputTokens, 4000); assert.equal(sent.generationConfig.responseMimeType, "application/json"); }
  }
});

test("providers: a missing key stops before any request and names the variable, not a value", async () => {
  for (const name of PROVIDER_NAMES) {
    const p = PROVIDERS[name];
    const { f, calls } = fakeFetch(200, {});
    await assert.rejects(callProvider(p, f, undefined, p.defaultModel, "s", "u", 100), (e: ProviderError) => e.message.includes(p.keyEnv) && e.sent === false);
    assert.equal(calls.length, 0);
  }
});

test("providers: an error is reported once, never retried, and never contains the key", async () => {
  for (const name of PROVIDER_NAMES) {
    const p = PROVIDERS[name];
    const { f, calls } = fakeFetch(401, { error: { message: `bad key ${KEY}` } });
    await assert.rejects(callProvider(p, f, KEY, p.defaultModel, "s", "u", 100), (e: ProviderError) => !e.message.includes(KEY) && e.sent && e.message.includes(p.keyEnv));
    assert.equal(calls.length, 1, `${name} retried`);
  }
});

test("providers: a cut-off reply is flagged so the caller can settle its cost and reject it", async () => {
  const cut = { claude: { stop_reason: "max_tokens", content: [], usage: { input_tokens: 1, output_tokens: 1 } }, openai: { status: "incomplete", incomplete_details: { reason: "max_output_tokens" }, output: [], usage: { input_tokens: 1, output_tokens: 1 } }, gemini: { candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [] } }], usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1 } } };
  for (const name of PROVIDER_NAMES) {
    const { f } = fakeFetch(200, cut[name]);
    assert.equal((await callProvider(PROVIDERS[name], f, KEY, PROVIDERS[name].defaultModel, "s", "u", 100)).truncated, true, name);
  }
});

test("providers: worst-case cost is known only for priced models", () => {
  for (const name of PROVIDER_NAMES) {
    const p = PROVIDERS[name];
    const w = worstCaseUsd(p, p.defaultModel, "s".repeat(3000), "u".repeat(3000), 4000);
    assert.ok(w !== null && w > 0 && w < 0.1, `${name}: ${w}`);
    assert.equal(worstCaseUsd(p, "made-up-model", "s", "u", 4000), null);
  }
});

test("providers: OpenAI defaults to gpt-6-luna; the deprecated nano stays priced only for an explicit --model", async () => {
  const p = PROVIDERS.openai;
  assert.equal(p.defaultModel, "gpt-6-luna");
  assert.deepEqual(p.prices["gpt-6-luna"], { input: 0.1, output: 0.5 });
  const { f, calls } = fakeFetch(200, replies(text).openai);
  await callProvider(p, f, KEY, "gpt-5.4-nano", "s", "u", 100);
  assert.equal(JSON.parse(String(calls[0].init?.body)).reasoning, undefined, "no reasoning field for a model without a set effort");
});
