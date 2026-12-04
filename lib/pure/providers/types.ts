// lib/pure/providers/types.ts
//
// One interface for the three AI providers. Each adapter follows the pattern
// of lib/b5r/screen/claude.ts: plain fetch, passed in so tests never reach
// the network; the key read by name and sent only in a header, never logged
// or put in an error; no retries (a retry is a second charge); a dated price
// table, and an unknown price means the cost cannot be capped.

export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

export type ProviderName = "claude" | "openai" | "gemini";
export const PROVIDER_NAMES: readonly ProviderName[] = ["claude", "openai", "gemini"];

export interface Price { input: number; output: number }

export interface Provider {
  name: ProviderName;
  /** The environment variable holding the key (its value is never printed). */
  keyEnv: string;
  defaultModel: string;
  /** USD per million tokens. A missing or null entry means unknown: paid calls are refused. */
  prices: Record<string, Price | null>;
  priceSource: string;
  request(model: string, key: string, system: string, user: string, maxOutputTokens: number): { url: string; init: RequestInit };
  /** Pulls the reply text and token usage out of a successful response body. */
  parse(body: unknown): { text: string; inputTokens: number | null; outputTokens: number | null; truncated: boolean };
}

export interface CallResult {
  provider: ProviderName;
  model: string;
  text: string;
  inputTokens: number | null;
  outputTokens: number | null;
  /** Reported cost, or null when usage or price is missing. */
  usd: number | null;
  /** The reply hit the output limit (still charged, so the caller settles it before rejecting it). */
  truncated: boolean;
}

/** Conservative input estimate: one token per three characters. */
export const estimateTokens = (text: string) => Math.ceil(text.length / 3);

export function priceFor(p: Provider, model: string): Price | null {
  return p.prices[model] ?? null;
}

export function costUsd(price: Price | null, inputTokens: number | null, outputTokens: number | null): number | null {
  if (!price || inputTokens === null || outputTokens === null) return null;
  return Math.round(((inputTokens * price.input + outputTokens * price.output) / 1e6) * 1e6) / 1e6;
}

/** The most a call can cost: the estimated input plus the full output allowance. */
export function worstCaseUsd(p: Provider, model: string, system: string, user: string, maxOutputTokens: number): number | null {
  return costUsd(priceFor(p, model), estimateTokens(system + user), maxOutputTokens);
}

export class ProviderError extends Error {
  /** true when the request reached the provider, so a charge may have happened. */
  constructor(message: string, public sent: boolean) {
    super(message);
  }
}

async function errorText(p: Provider, r: Response): Promise<string> {
  let msg = "";
  try {
    const body = await r.text();
    try {
      const j = JSON.parse(body) as { error?: { message?: string } | string };
      msg = typeof j.error === "string" ? j.error : j.error?.message ?? body.slice(0, 300);
    } catch { msg = body.slice(0, 300); }
  } catch { /* no body */ }
  const hint = r.status === 401 || r.status === 403 ? ` (check ${p.keyEnv})` : r.status === 429 ? " (rate-limited or out of credit)" : "";
  return `${p.name} API ${r.status}: ${msg || r.statusText}${hint}`;
}

/** One call, never retried. The key is used only for the request header. */
export async function callProvider(
  p: Provider, f: Fetch, key: string | undefined, model: string, system: string, user: string, maxOutputTokens: number,
): Promise<CallResult> {
  if (!key) throw new ProviderError(`set ${p.keyEnv} in your shell first`, false);
  const { url, init } = p.request(model, key, system, user, maxOutputTokens);
  let r: Response;
  try {
    r = await f(url, init);
  } catch (e) {
    const why = (e as Error).message.split(key).join("[key]");
    throw new ProviderError(`${p.name}: the request failed in transit (${why}); it may or may not have been charged`, true);
  }
  if (!r.ok) throw new ProviderError((await errorText(p, r)).split(key).join("[key]"), true);
  const parsed = p.parse(await r.json());
  return {
    provider: p.name, model, text: parsed.text, inputTokens: parsed.inputTokens, outputTokens: parsed.outputTokens,
    usd: costUsd(priceFor(p, model), parsed.inputTokens, parsed.outputTokens), truncated: parsed.truncated,
  };
}
