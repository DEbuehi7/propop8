// Shared test data for the Pure AI tests. Not a test file itself.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { RequestContext } from "../../lib/pure/engine";
import type { SongSpec } from "../../lib/pure/spec";

export const CTX: RequestContext = {
  request: "EDO EDO BOY and the Trio in Lagos, 1935",
  family: "edo",
  ensemble: "trio",
  embodiment: "humanoid",
  references: ["Fela Kuti"],
};

/** A spec that passes every check: Am, C, Am, A, Am moves one voice per change and comes home. */
export function goodSpec(): SongSpec {
  return {
    schema: 1,
    title: "Lagos Lanterns",
    request: CTX.request,
    family: "edo",
    ensemble: "trio",
    embodiment: "humanoid",
    era: "1935",
    place: "Lagos",
    bpm: 96,
    meter: "4/4",
    loop: ["Am", "C", "Am", "A", "Am"],
    voices: [
      { voice: "low", sungBy: ["EDO EDO BOY"] },
      { voice: "middle", sungBy: ["NIKA NIKA", "instrument:kora"] },
      { voice: "high", sungBy: ["IARA IARA"] },
    ],
    references: ["Fela Kuti"],
    traits: ["1930s palm-wine guitar", "call and response horns"],
    style: "96 BPM 1930s Lagos palm-wine highlife, two acoustic guitars, agidigbo thumb piano, talking drum, shekere, warm male lead, two bright female voices, call and response",
    sections: [
      { name: "Verse 1", singers: ["EDO EDO BOY"], language: "en", lines: ["Lantern light on the Marina road", "three voices carry the evening load"] },
      { name: "Chorus", singers: ["NIKA NIKA", "IARA IARA"], language: "yo", lines: ["Okan, eji, eta"], meaning: ["One, two, three"] },
    ],
    dance8Cue: "a slow side-step that lands on every chord change",
  };
}

export const tmp = (label: string) => mkdtempSync(join(tmpdir(), `pure-${label}-`));

/** A fake fetch that records every call and answers with the given status and body. */
export function fakeFetch(status: number, body: unknown) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const f = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  };
  return { f, calls };
}

/** The same spec wrapped the way each provider returns text. */
export const replies = (text: string) => ({
  claude: { stop_reason: "end_turn", content: [{ type: "text", text }], usage: { input_tokens: 2000, output_tokens: 900 } },
  openai: { status: "completed", output: [{ type: "message", content: [{ type: "output_text", text }] }], usage: { input_tokens: 2000, output_tokens: 900 } },
  gemini: { candidates: [{ finishReason: "STOP", content: { parts: [{ text }] } }], usageMetadata: { promptTokenCount: 2000, candidatesTokenCount: 700, thoughtsTokenCount: 200 } },
});
