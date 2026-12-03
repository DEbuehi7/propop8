// lib/pure/providers/claude.ts
//
// Anthropic Messages API. Reuses the endpoint, key name, version, default
// model and dated price table of the existing B5R photo screen
// (lib/b5r/screen/claude.ts), so the two never disagree.

import { ANTHROPIC_API, API_VERSION, DEFAULT_MODEL, KEY_ENV, MODEL_PRICES, PRICE_SOURCE } from "../../b5r/screen/claude";
import type { Provider } from "./types";

export const claude: Provider = {
  name: "claude",
  keyEnv: KEY_ENV,
  defaultModel: DEFAULT_MODEL,
  prices: MODEL_PRICES,
  priceSource: PRICE_SOURCE,
  request(model, key, system, user, maxOutputTokens) {
    return {
      url: ANTHROPIC_API,
      init: {
        method: "POST",
        headers: { "x-api-key": key, "anthropic-version": API_VERSION, "content-type": "application/json" },
        body: JSON.stringify({ model, max_tokens: maxOutputTokens, system, messages: [{ role: "user", content: user }] }),
      },
    };
  },
  parse(body) {
    const j = body as { stop_reason?: string; content?: { type: string; text?: string }[]; usage?: { input_tokens?: number; output_tokens?: number } };
    const text = (j.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
    return { text, inputTokens: j.usage?.input_tokens ?? null, outputTokens: j.usage?.output_tokens ?? null, truncated: j.stop_reason === "max_tokens" };
  },
};
