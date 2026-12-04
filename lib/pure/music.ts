// lib/pure/music.ts
//
// Audio generation is OFF in Pure AI v1. This is the interface a future music
// adapter will implement, so v1.2 can plug one in without touching the rest.
// For later reference only: Google's Lyria 3 was listed at about $0.04 per
// 30-second clip and $0.08 per full song (read 2026-12-02). Verify before use.

import type { SongSpec } from "./spec";

export interface MusicAdapter {
  name: string;
  renderAudio(spec: SongSpec): Promise<{ file: string; usd: number }>;
}

export const lyria: MusicAdapter = {
  name: "lyria",
  async renderAudio() {
    throw new Error("audio generation is not enabled in Pure AI v1");
  },
};
