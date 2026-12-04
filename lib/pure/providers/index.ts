// lib/pure/providers/index.ts
import { claude } from "./claude";
import { gemini } from "./gemini";
import { openai } from "./openai";
import type { Provider, ProviderName } from "./types";

export const PROVIDERS: Record<ProviderName, Provider> = { claude, openai, gemini };
export * from "./types";
