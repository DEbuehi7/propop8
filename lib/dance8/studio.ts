/**
 * lib/dance8/studio.ts
 * ----------------------------------------------------------------------------
 * Read-side helpers for the local Dance8 studio page (app/dance8). It shows
 * what the Dance8 commands wrote into the Stuttr library and changes nothing
 * itself; approving or retiring a clip goes through pipeline.setClipStatus,
 * the same function the CLI uses.
 *
 * The studio only exists on the owner's laptop: it is off unless
 * DANCE8_STUDIO=local AND the server runs in development (`next dev`). A
 * production build (Netlify) never serves it, whatever its env says.
 */

import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve, sep } from "node:path";
import type { CueMap, VisualClipLibrary } from "./contracts/scene";

export function studioEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.DANCE8_STUDIO === "local" && env.NODE_ENV === "development";
}

export function libraryRoot(env: Record<string, string | undefined> = process.env): string {
  const raw = env.STUTTR_LIBRARY ?? join(homedir(), "StuttrLibrary");
  return resolve(raw.startsWith("~") ? join(homedir(), raw.slice(1)) : raw);
}

/** Song ids and clip ids are plain slugs; anything else is refused before it reaches the disk. */
export const SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/i;
const MEDIA_NAME = /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,120}\.(mp4|mov|webm)$/;

export interface SongListing { id: string; planned: boolean; clips: number; renders: number }

export function listSongs(library: string): SongListing[] {
  if (!existsSync(library)) return [];
  return readdirSync(library, { withFileTypes: true })
    .filter((d) => d.isDirectory() && SLUG.test(d.name))
    .map((d) => {
      const s = songSummary(library, d.name);
      return { id: d.name, planned: !!s.cuemap, clips: s.clips.length, renders: s.renders.length };
    })
    .filter((s) => s.planned || s.renders > 0)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export interface MediaFile { kind: MediaKind; name: string; label: string; bytes: number; modified: string }
export type MediaKind = "clip" | "render" | "split";

export interface SongSummary {
  id: string;
  cuemap: CueMap | null;
  bpm: number | null;
  clips: (VisualClipLibrary["clips"][number] & { hasFile: boolean })[];
  renders: MediaFile[];
  splits: MediaFile[];
  kirtledEvents: number | null;
}

function readJson<T>(p: string): T | null {
  try { return JSON.parse(readFileSync(p, "utf8")) as T; } catch { return null; }
}

function mediaIn(dir: string, kind: MediaKind, labelPrefix = ""): MediaFile[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => MEDIA_NAME.test(n))
    .map((n) => {
      const st = statSync(join(dir, n));
      return { kind, name: labelPrefix ? `${labelPrefix}/${n}` : n, label: labelPrefix ? `${labelPrefix} · ${n}` : n, bytes: st.size, modified: st.mtime.toISOString() };
    })
    .sort((a, b) => b.modified.localeCompare(a.modified));
}

export function songSummary(library: string, id: string): SongSummary {
  if (!SLUG.test(id)) throw new Error("bad song id");
  const dir = join(library, id, "dance8");
  const cuemap = readJson<CueMap>(join(dir, `${id}.cuemap.json`));
  const lib = readJson<VisualClipLibrary>(join(dir, `${id}.clips.json`));
  const kirtled = readJson<{ events?: unknown[] }>(join(dir, `${id}.kirtled-events.json`));
  const splitRoot = join(dir, "kirtled");
  const splits = existsSync(splitRoot)
    ? readdirSync(splitRoot, { withFileTypes: true })
        .filter((d) => d.isDirectory() && SLUG.test(d.name))
        .flatMap((d) => mediaIn(join(splitRoot, d.name, "out"), "split", d.name))
    : [];
  return {
    id,
    cuemap,
    bpm: cuemap?.tempo?.[0]?.bpm ?? null,
    clips: (lib?.clips ?? []).map((c) => ({ ...c, hasFile: MEDIA_NAME.test(c.file) && existsSync(join(dir, "clips", c.file)) })),
    renders: mediaIn(join(dir, "renders"), "render"),
    splits,
    kirtledEvents: Array.isArray(kirtled?.events) ? kirtled!.events!.length : null,
  };
}

/**
 * The absolute path of a media file the studio may play, or null. Only
 * <song>/dance8/clips/<file>, <song>/dance8/renders/<file> and
 * <song>/dance8/kirtled/<take>/out/<file>; names are checked against a strict
 * pattern and the result must still sit inside that folder.
 */
export function mediaPath(library: string, song: string, kind: string, name: string): string | null {
  if (!SLUG.test(song)) return null;
  const dance8 = join(library, song, "dance8");
  let dir: string, file: string;
  if (kind === "clip" || kind === "render") {
    if (!MEDIA_NAME.test(name)) return null;
    dir = join(dance8, kind === "clip" ? "clips" : "renders"); file = name;
  } else if (kind === "split") {
    const [take, n, ...rest] = name.split("/");
    if (rest.length || !take || !n || !SLUG.test(take) || !MEDIA_NAME.test(n)) return null;
    dir = join(dance8, "kirtled", take, "out"); file = n;
  } else return null;
  const p = resolve(dir, file);
  if (!p.startsWith(resolve(dir) + sep) || !existsSync(p)) return null;
  // a link inside the folder must not lead outside the song's Dance8 folder
  const real = realpathSync(p);
  if (!real.startsWith(realpathSync(dance8) + sep)) return null;
  return real;
}

/** Song length in bars, from the cue map. */
export function barsOf(map: CueMap | null): number {
  return map?.cues?.length ? Math.max(...map.cues.map((c) => c.endBar)) : 0;
}
