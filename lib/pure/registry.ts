// lib/pure/registry.ts
//
// The three artist families and their embodiments (canon/pure/artists.json).
// An embodiment (humanoid, cybernetic, brick-built ...) is a look of an
// existing artist, never a new artist: it always resolves to its parent.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { FamilyId } from "./spec";

export interface Family {
  id: FamilyId;
  name: string;
  kind: "human" | "fictional";
  about: string;
  ensembles: Record<string, string[]>;
  /** Characters who dance in this family's world and never sing. */
  dancers: string[];
  voice: string;
  style: string;
  rights: string;
  sources: string[];
}

export interface Embodiment {
  id: string;
  label: string;
  /** Other names for the same look, e.g. "brick-form" for "brick-built". */
  aliases?: string[];
}

export interface Registry {
  schema: 1;
  families: Family[];
  embodiments: Embodiment[];
}

export const ARTISTS_PATH = join(__dirname, "..", "..", "canon", "pure", "artists.json");
export const BLOCKED_NAMES_PATH = join(__dirname, "..", "..", "canon", "pure", "blocked-names.json");

export function loadRegistry(path = ARTISTS_PATH): Registry {
  const r = JSON.parse(readFileSync(path, "utf8")) as Registry;
  if (r.schema !== 1 || !Array.isArray(r.families) || r.families.length !== 3) {
    throw new Error(`${path}: expected schema 1 with exactly three artist families`);
  }
  return r;
}

export function loadBlockedNames(path = BLOCKED_NAMES_PATH): string[] {
  const r = JSON.parse(readFileSync(path, "utf8")) as { names: string[] };
  return r.names;
}

export function family(reg: Registry, id: string): Family | null {
  return reg.families.find((f) => f.id === id) ?? null;
}

/** An embodiment by id or alias, case-insensitive. */
export function findEmbodiment(reg: Registry, idOrAlias: string): Embodiment | null {
  const k = idOrAlias.trim().toLowerCase();
  return reg.embodiments.find((e) => e.id === k || (e.aliases ?? []).includes(k)) ?? null;
}

/** An embodiment is always a variant of a parent family; there is no free-standing embodiment. */
export function resolveEmbodiment(reg: Registry, familyId: string, embodimentId: string): { parent: Family; embodiment: Embodiment } | null {
  const parent = family(reg, familyId);
  const embodiment = findEmbodiment(reg, embodimentId);
  return parent && embodiment ? { parent, embodiment } : null;
}

/** Fields still waiting for the owner, e.g. T.E.H.O. B9's voice and style. */
export function openTodos(reg: Registry): string[] {
  const out: string[] = [];
  for (const f of reg.families) {
    for (const k of ["voice", "style", "rights", "about"] as const) {
      if (/^TODO/i.test(f[k])) out.push(`${f.name}: ${k}`);
    }
  }
  return out;
}
