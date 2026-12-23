import { studioEnabled } from "@/lib/dance8/studio";

export type Tile = { href: string; title: string; sub: string; accent: string };

/* One-row launcher for the /admin page. Add or remove tiles here. */
const TILES: Tile[] = [
  { href: "/admin/intakes", title: "Audit Intakes", sub: "Release held · resend links", accent: "#4FD69C" },
  { href: "/admin/review", title: "Ledger Review", sub: "Review findings · approve · send", accent: "#03edff" },
  { href: "/plate", title: "Plate8", sub: "Entertainment rig · 6 pages", accent: "#E92AD6" },
  { href: "/admin/dance8", title: "Dance8 Studio", sub: "Songs · clips · renders (local)", accent: "#B44CFF" },
  { href: "/tools/recert", title: "Recert Flow Engine", sub: "AR form filler", accent: "#3DDCE8" },
  { href: "/admin/let", title: "LET Network", sub: "Eon · Lumen · Node 03", accent: "#4FD69C" },
  { href: "/brrrr", title: "BRRRR / AIM-B5R", sub: "Screen · Monte Carlo simulate", accent: "#F2A33A" },
  { href: "/admin/b5r", title: "B5R Pipeline", sub: "Saved deals · actuals · calibration", accent: "#F2A33A" },
  { href: "/admin/b5r/facade", title: "Façade Intelligence", sub: "Masks · seven gates · decision contract", accent: "#F2A33A" },
  { href: "/infographics", title: "Infographics", sub: "Boards + visuals", accent: "#8B7CF6" },
  { href: "/audit", title: "Audit (public)", sub: "What clients see", accent: "#A3A9B8" },
  { href: "/ingest", title: "Ledger Screening (public)", sub: "Free CSV check", accent: "#A3A9B8" },
  { href: "/tools/vacancy-calculator", title: "Vacancy Calculator (public)", sub: "Free diagnostic", accent: "#A3A9B8" },
  { href: "/", title: "Public site", sub: "Home page", accent: "#A3A9B8" },
];

/**
 * The Dance8 studio reads the local Stuttr library and is off outside `next dev`
 * with DANCE8_STUDIO=local (lib/dance8/studio.ts), so its tile appears only where
 * the page will open; the live site never shows a link that would 404.
 */
export function launchpadTiles(env: Record<string, string | undefined> = process.env): Tile[] {
  return TILES.filter((t) => t.href !== "/admin/dance8" || studioEnabled(env));
}
