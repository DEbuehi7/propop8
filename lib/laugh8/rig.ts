/**
 * Laugh8 D.A.S.H. face rig, canon v1.0.0 (owner approved 31 Dec 2026).
 *
 * Pure geometry and timing: no audio, no network, no randomness. All numbers
 * were measured from the approved rig sheet. Mouth units are the sheet's
 * 350 x 240 panel; eye units are its 257 x 194 panel.
 *
 * Invariants (tested):
 *  - six mouth tiles exist in every frame, including every in-between frame;
 *  - at rest the two rows overlap exactly, so three dashes are visible;
 *  - eyes are square; the approved looks are left, right and up, plus blink.
 */

export const RIG_VERSION = "1.0.0";
export const MOUTH_PANEL = { w: 350, h: 240 } as const;
export const EYE_PANEL = { w: 257, h: 194 } as const;

export type Viseme = "REST" | "AI" | "EH" | "O" | "U" | "ST";
export type Look = "left" | "right" | "up";
export type Rect = { x: number; y: number; w: number; h: number };

type Shape = { x: readonly [number, number, number]; w: readonly [number, number, number]; h: number; top: number; bottom: number };

export const VISEMES: Readonly<Record<Viseme, Shape>> = {
  REST: { x: [72, 146, 220], w: [58, 58, 58], h: 8, top: 112, bottom: 112 },
  AI: { x: [74, 145, 222], w: [54, 60, 54], h: 27, top: 81, bottom: 133 },
  EH: { x: [71, 142, 219], w: [60, 66, 60], h: 19, top: 95, bottom: 126 },
  O: { x: [86, 149, 234], w: [30, 52, 30], h: 24, top: 82, bottom: 134 },
  U: { x: [89, 155, 237], w: [24, 40, 24], h: 16, top: 96, bottom: 128 },
  ST: { x: [70, 144, 218], w: [62, 62, 62], h: 11, top: 106, bottom: 123 },
};

/** Letters the approved sheet assigns. */
export const SHEET_LETTERS: Readonly<Record<string, Viseme>> = {
  m: "REST", b: "REST", p: "REST", a: "AI", i: "AI", e: "EH", h: "EH", o: "O", u: "U", s: "ST", t: "ST",
};

/** Letters the sheet does not cover. Derived by nearest mouth shape; NOT canon until the owner approves. */
export const DERIVED_LETTERS: Readonly<Record<string, Viseme>> = {
  c: "ST", d: "ST", f: "ST", g: "EH", j: "ST", k: "EH", l: "ST", n: "ST", q: "U", r: "EH", v: "ST", w: "U", x: "ST", y: "EH", z: "ST",
};

export function tiles(v: Viseme): Rect[] {
  const s = VISEMES[v];
  return [s.top, s.bottom].flatMap((y) => s.x.map((x, i) => ({ x, y, w: s.w[i], h: s.h })));
}

export type Cue = { t: number; viseme: Viseme };
export type TimedWord = { text: string; start: number; end: number };

/** Mouth shapes for one word, neighbours merged ("oo" is one U). */
export function wordVisemes(text: string): Viseme[] {
  const out: Viseme[] = [];
  const s = text.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "").replace(/oo/g, "u");
  for (const c of s) {
    const v = SHEET_LETTERS[c] ?? DERIVED_LETTERS[c];
    if (out[out.length - 1] !== v) out.push(v);
  }
  return out;
}

/** Cues from word timings (seconds), e.g. from a speech alignment file. The mouth rests between words. */
export function cuesFromWords(words: readonly TimedWord[]): Cue[] {
  const cues: Cue[] = [{ t: 0, viseme: "REST" }];
  let last = 0;
  for (const w of words) {
    if (!(Number.isFinite(w.start) && Number.isFinite(w.end) && w.end > w.start)) throw new Error(`word "${w.text}" has no duration`);
    if (w.start < last) throw new Error(`word "${w.text}" starts before the previous one ends`);
    last = w.end;
    const vs = wordVisemes(w.text);
    vs.forEach((viseme, i) => cues.push({ t: w.start + ((w.end - w.start) * i) / vs.length, viseme }));
    cues.push({ t: w.end, viseme: "REST" });
  }
  return cues;
}

/** Silent preview timing when there is no recording. Use cuesFromWords for real lip-sync. */
export function previewWords(line: string, secondsPerLetter = 0.075, gap = 0.09): TimedWord[] {
  let t = 0.3;
  return line.split(/\s+/).filter((w) => wordVisemes(w).length > 0).map((text) => {
    const start = t;
    const end = start + Math.max(0.14, wordVisemes(text).length * secondsPerLetter);
    t = end + (/[.,!?;:]$/.test(text) ? gap * 4 : gap);
    return { text, start, end };
  });
}

/** The six tiles at time t; each change eases over `ease` seconds after its cue. */
export function mouthAt(cues: readonly Cue[], t: number, ease = 0.05): Rect[] {
  let i = 0;
  while (i + 1 < cues.length && cues[i + 1].t <= t) i++;
  const to = tiles(cues[i]?.viseme ?? "REST");
  if (i === 0 || ease <= 0) return to;
  const k = Math.min(1, Math.max(0, (t - cues[i].t) / ease));
  const from = tiles(cues[i - 1].viseme);
  const mix = (a: number, b: number) => a + (b - a) * k;
  return to.map((r, n) => ({ x: mix(from[n].x, r.x), y: mix(from[n].y, r.y), w: mix(from[n].w, r.w), h: mix(from[n].h, r.h) }));
}

const EYE = { x: [61, 142] as const, y: 66, size: 57 };
const PUPIL = 21;
const OFFSET: Readonly<Record<Look, readonly [number, number]>> = { left: [5, 18], right: [31, 18], up: [18, 5] };

export type Eyes = { whites: Rect[]; pupils: Rect[] };

export function eyes(look: Look, blinking = false): Eyes {
  if (blinking) return { whites: EYE.x.map((x) => ({ x, y: 95, w: EYE.size, h: 4 })), pupils: [] };
  const [dx, dy] = OFFSET[look];
  return {
    whites: EYE.x.map((x) => ({ x, y: EYE.y, w: EYE.size, h: EYE.size })),
    pupils: EYE.x.map((x) => ({ x: x + dx, y: EYE.y + dy, w: PUPIL, h: PUPIL })),
  };
}

/** Fixed blink rhythm, so the same time always gives the same frame. Timing is derived, not on the sheet. */
export function isBlinking(t: number, every = 3.4, length = 0.12): boolean {
  return t >= 0 && t % every >= every - length;
}
