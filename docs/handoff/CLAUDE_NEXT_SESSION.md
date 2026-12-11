# Handoff for the next Claude session (as of 7 Dec 2026)

Paste everything below the line as the first message of a new Claude session.

---

You're picking up my AIM / PropOps8 / Dance8 work. Before doing anything, clone or pull `DEbuehi7/propop8` (branch `main`), read `CLAUDE.md`, `docs/README.md`, `docs/canon/README.md` (change log) and this file, `docs/handoff/CLAUDE_NEXT_SESSION.md`. Then tell me in a few lines what you found and wait for my first request.

**Standing rules** (also in `CLAUDE.md`): Observe → Classify → Validate → Plan → Mutate → Verify. Never paste or commit secrets; check names and locations only. Canon in `lib/canon/` is locked by a hash: a LOCKED entry changes only with my approval, a `CANON_VERSION` bump and `UPDATE_GOLDEN=1 npm test`. `npm run verify` before anything ships. Don't merge, deploy, enable billing or make paid API calls unless I say so. Commit to a branch and open a PR.

## Where things stand

**Canon 1.19.0** (stacked on PR #90: check #90 is merged first). The AI-drift doctrine is canon (GOV-32 to GOV-37, `docs/canon/AI_DRIFT.md`); the replay harness is not built. Before that, 1.18.0: The Kirtled Cybernetic Player study is filed as research (`docs/dance8/CYBERNETIC_PLAYER.md`, D8-33 to D8-36); nothing is built. Latest addition: **Dance8 Atlas** (D8-26 to D8-32, `docs/dance8/ATLAS.md`).
- Five Kirtled words gain Atlas meanings (KA Initiate, RA Adapt, LA Express, TI Transition, DO Resolve), keeping their move roles and wordmark colours (RA/LA/KA magenta, TI gold, DO teal). IR (reflect, integrate, regenerate) is the violet recursive layer, never a note.
- All 18 nodes registered in `ATLAS_NODES`; origin triangle Benin City → Republic of Benin → Lagos. LOD-0 built; LOD-1 (one origin-triangle composition) is next.
- **Open:** Kansas City is in Kansas; Edmonton and Doha are in no route; six nodes have no expression word.

**Merged recently**
- #82–83 Pure AI v1 (`npm run pure`). ZĀRIYÀ sings in Stuttr's duo; T.E.H.O. B9 is solo. Artist matrix v2.5 approved. Pure monthly cap is $0; the $1 live test has never been run (my laptop, my keys).
- #84 $199 Rent Roll Integrity Review: engine, `/sample-review` synthetic sample, `npm run rentroll`, SOP in `docs/audit/RENT_ROLL_REVIEW_SOP.md`.
- #85 Next.js 16.4.6 security fix.
- #86 Siren's locked look (`docs/dance8/characters/siren/`).
- #87 KIRTLED split-screen tool (`scripts/dance8/kirtled_split/`).
- #88 Dance8 studio at `/admin/dance8` (`DANCE8_STUDIO=local npm run dev`, admin sign-in).

**In progress outside the repo**
- **EDO The Legacy Siren video:** four Kling clips exist (clip 2's pad flashes pink). New Kling clips with in-clip touch glow, from start/end frames with the triangles lit, are being made: 2 clips now, 2 after my Kling credits renew. Wireframe clips may come from Gemini instead of the tracked wireframe.
- **Tool gap:** when Kling's own glow is good, the split tool needs a switch to turn its glow off for those clips (not built).
- **Revenue gate (AIM Operating Ledger, Google Sheet made by ChatGPT, read-only to Claude):** before the first $199 sale I must confirm my job terms in writing and create the $199 payment link. No new product builds before a paying customer, except what I explicitly ask for.
- **Hanwa Innovation Solutions:** registered years ago as an LLC (pending revival). I prefer "Inc."; logo uses "Inc." until I check its status on bizfileonline.sos.ca.gov and either revive and convert, or form a new Inc.

## Who does what
- **Claude:** builds and operates (repo, tests, PRs, Gmail/Drive tasks).
- **ChatGPT:** architecture, review, image boards.
- **Gemini:** research challenge, Google Workspace, video.
- One produces, a second reviews when the risk justifies it.
