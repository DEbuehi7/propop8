// lib/pure/providers/gemini.ts
//
// Gemini API generateContent (v1beta), JSON response mode.
// Key: GEMINI_API_KEY, sent only in the x-goog-api-key header (never in the URL).
// Thinking tokens are billed as output, so they are counted as output here.
//
// Price verified on ai.google.dev/gemini-api/docs/pricing on 2026-12-03:
// standard paid tier, text input $0.25 and output (including thinking) $1.50
// per million tokens; gemini-3.1-flash-lite is a stable id, not a preview.

import type { Provider } from "./types";

export const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export const gemini: Provider = {
  name: "gemini",
  keyEnv: "GEMINI_API_KEY",
  defaultModel: "gemini-3.1-flash-lite",
  prices: {
    "gemini-3.1-flash-lite": { input: 0.25, output: 1.5 },
  },
  priceSource: "ai.google.dev/gemini-api/docs/pricing, standard paid tier, verified 2026-12-03",
  request(model, key, system, user, maxOutputTokens) {
    return {
      url: `${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent`,
      init: {
        method: "POST",
        headers: { "x-goog-api-key": key, "content-type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { responseMimeType: "application/json", maxOutputTokens },
        }),
      },
    };
  },
  parse(body) {
    const j = body as {
      candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
      usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
    };
    const c = j.candidates?.[0];
    const text = (c?.content?.parts ?? []).map((p) => p.text ?? "").join("");
    const u = j.usageMetadata;
    const output = u?.candidatesTokenCount === undefined ? null : u.candidatesTokenCount + (u.thoughtsTokenCount ?? 0);
    return { text, inputTokens: u?.promptTokenCount ?? null, outputTokens: output, truncated: c?.finishReason === "MAX_TOKENS" };
  },
};
