// lib/pure/providers/openai.ts
//
// OpenAI Responses API (POST /v1/responses), JSON output mode.
// Key: OPENAI_API_KEY, sent only as a Bearer header.
//
// The price below comes from a secondary listing of OpenAI's pricing page,
// not the page itself. Check both the model id and its price on
// developers.openai.com/api/docs/pricing before the first live call, and
// correct this table if they differ.

import type { Provider } from "./types";

export const OPENAI_API = "https://api.openai.com/v1/responses";

export const openai: Provider = {
  name: "openai",
  keyEnv: "OPENAI_API_KEY",
  defaultModel: "gpt-5.4-nano",
  prices: {
    "gpt-5.4-nano": { input: 0.2, output: 1.25 },
  },
  priceSource: "developersdigest.tech listing of developers.openai.com pricing, read 2026-12-02; VERIFY on the official page before a live call",
  request(model, key, system, user, maxOutputTokens) {
    return {
      url: OPENAI_API,
      init: {
        method: "POST",
        headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify({ model, instructions: system, input: user, max_output_tokens: maxOutputTokens, text: { format: { type: "json_object" } } }),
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
    return { text, inputTokens: j.usage?.input_tokens ?? null, outputTokens: j.usage?.output_tokens ?? null, truncated };
  },
};
