// lib/pure/live.ts
//
// A live (paid) spec request, in this order, and no other:
//   1. no key -> stop (nothing reserved, nothing sent)
//   2. a validated spec for the same request, rules, provider and model
//      already exists -> reuse it (nothing paid)
//   3. reserve the worst-case cost (refused if paid calls are off, the cap is
//      $0, the price is unknown or the cap would be passed)
//   4. one call, never retried, never handed to another provider
//   5. settle with the reported cost; if the outcome is unclear, the
//      reservation stays
//   6. the reply goes through validateReply, the same path as a pasted reply

import type { Budget } from "./budget";
import { cacheKey, canonHash, findReusable, requestHash, saveRecord, validateReply, buildPrompt, type RequestContext, type SpecRecord } from "./engine";
import { callProvider, ProviderError, worstCaseUsd, type Fetch, type Provider } from "./providers";
import type { Registry } from "./registry";

export const MAX_OUTPUT_TOKENS = 4000;

export interface LiveResult {
  reused: boolean;
  path: string;
  record: SpecRecord;
}

export async function liveSpec(opts: {
  ctx: RequestContext; provider: Provider; model?: string; key: string | undefined; fetch: Fetch;
  budget: Budget; home: string; reg: Registry; blocked: string[]; now?: () => Date;
}): Promise<LiveResult> {
  const { ctx, provider, key, budget, home, reg, blocked } = opts;
  const model = opts.model ?? provider.defaultModel;
  const now = opts.now ?? (() => new Date());
  if (!key) throw new ProviderError(`set ${provider.keyEnv} in your shell first`, false);

  const key24 = cacheKey(requestHash(ctx), canonHash(), provider.name, model);
  const hit = await findReusable(home, key24);
  if (hit) return { reused: true, path: hit.path, record: hit.record };

  const { system, user } = buildPrompt(ctx, reg);
  const reservation = await budget.reserve(provider.name, model, worstCaseUsd(provider, model, system, user, MAX_OUTPUT_TOKENS));

  let call;
  try {
    call = await callProvider(provider, opts.fetch, key, model, system, user, MAX_OUTPUT_TOKENS);
  } catch (e) {
    if (e instanceof ProviderError && !e.sent) await budget.release(reservation);
    // Sent but failed: the reservation stays until reconciled by hand.
    throw e;
  }
  await budget.settle(reservation, call.usd);

  const record = validateReply(call.text, ctx, reg, blocked, {
    kind: "api", provider: call.provider, model: call.model, usd: call.usd, inputTokens: call.inputTokens, outputTokens: call.outputTokens,
  }, now());
  if (call.truncated) {
    record.evidence = "invalid";
    record.spec = null;
    record.errors.push("the reply was cut off at the output limit");
  }
  const stamp = now().toISOString().replace(/[:.]/g, "-");
  const path = await saveRecord(home, record, `api-${key24}-${stamp}`);
  return { reused: false, path, record };
}
