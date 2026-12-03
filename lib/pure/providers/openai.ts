// lib/pure/providers/openai.ts
//
// OpenAI Responses API (POST /v1/responses), JSON output mode.
// Key: OPENAI_API_KEY, sent only as a Bearer header.
//
// Default model gpt-6-luna. OpenAI's deprecations page lists gpt-5.4-nano for
// shutdown on 2027-04-01 with gpt-6-luna as its replacement; the nano price
// is kept only so an explicit --model gpt-5.4-nano stays capped until then.
// gpt-6-luna is a reasoning model: reasoning tokens are billed as output and
// count against max_output_tokens, so effort is set low for a JSON spec.
// Any model can still be chosen with --model; an unpriced one is refused.

import type { Provider } from "./types";

export const OPENAI_API = "https://api.openai.com/v1/responses";

/** Reasoning effort sent for models that accept it (gpt-6-luna takes none|low|medium|high|xhigh|max). */
export const REASONING_EFFORT: Record<string, string> = {
  "gpt-6-luna": "low",
};

export const openai: Provider = {
  name: "openai",
  keyEnv: "OPENAI_API_KEY",
  defaultModel: "gpt-6-luna",
  prices: {
    "gpt-6-luna": { input: 0.1, output: 0.5 },
    // Deprecated: shutdown 2027-04-01 (developers.openai.com/api/docs/deprecations).
    "gpt-5.4-nano": { input: 0.2, output: 1.25 },
  },
  priceSource:
    "gpt-6-luna: developers.openai.com/api/docs/models/gpt-6-luna, standard tier, verified 2026-12-03 (prompts over 272K tokens bill higher; Pure AI prompts are far below). gpt-5.4-nano: secondary listing read 2026-12-02, deprecated.",
  request(model, key, system, user, maxOutputTokens) {
    const effort = REASONING_EFFORT[model];
    return {
      url: OPENAI_API,
      init: {
        method: "POST",
        headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify({
          model, instructions: system, input: user, max_output_tokens: maxOutputTokens,
          text: { format: { type: "json_object" } },
          ...(effort ? { reasoning: { effort } } : {}),
        }),
      },
    };
  },
  parse(body) {
    const j = body as {
      status?: string; incomplete_details?: { reason?: string } | null;
      output?: { type: string; content?: { type: string; text?: string }[] }[];
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const text = (j.output ?? [])
      .filter((o) => o.type === "message")
      .flatMap((o) => o.content ?? [])
      .filter((c) => c.type === "output_text")
      .map((c) => c.text ?? "")
      .join("");
    const truncated = j.status === "incomplete" && j.incomplete_details?.reason === "max_output_tokens";
    // usage.output_tokens already includes reasoning tokens.
    return { text, inputTokens: j.usage?.input_tokens ?? null, outputTokens: j.usage?.output_tokens ?? null, truncated };
  },
};
