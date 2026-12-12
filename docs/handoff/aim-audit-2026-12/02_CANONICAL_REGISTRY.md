# 02 Canonical registry (pointer, not a copy)

The authority is `lib/canon/` (hash-locked by `tests/canon.test.ts`), summarized in `docs/canon/README.md`, full register in `docs/canon/REGISTER.md`. **Canon version 1.20.0**, 245 entries (1.19.0 had 235). Counts by status are in `docs/PROJECT_STATE.md`. A LOCKED entry changes only with the owner's approval and a version bump. This file does not restate the register.

## Versions (Verified, `docs/PROJECT_STATE.md`)

`CANON_VERSION` 1.20.0 · audit `ENGINE_VERSION` 1.1.0 · `RENT_ROLL_REVIEW_VERSION` 1.0.0 · `PURE_RULES_VERSION` 1.0.0 · `PHASE1_RULES_VERSION` phase1-gate-1.0.0 · Next.js 16.4.6 · Node 22 on Netlify.

## Rules most relevant to this audit

| ID | Rule (short) | Status |
|---|---|---|
| TRI-13 | G.A.T.E.S. = Genome, AIM, Triadic, EDO, System. No other expansion | LOCKED |
| TRI-14 | AIM and EDO are never expanded in art, copy or interfaces | LOCKED |
| GOV-14 | Calculations are deterministic; AI explains, never decides | LOCKED |
| GOV-15 | Media and property data never merge | LOCKED |
| GOV-16 | No employer data or imagery without written clearance | LOCKED |
| GOV-24 | Autonomy stays bounded; prove the first property decision before 99% autonomy | LOCKED |
| GOV-32 to 35 | AI proposes, deterministic validation decides; seven drift types; five protections; promotion gate | LOCKED |
| GOV-36 | AIM-DIB v0.1 (proposed name) | SPEC, not built |
| GOV-37 | Chess-engine and hardware analogies | RESEARCH |
| GOV-38, GOV-40 | Hanwa and AIM stay separate; Hanwa restraint (1.20.0) | LOCKED |
| GOV-39 | Hanwa founding documents HIS-01 to HIS-08 | SPEC, not built |
| B5R-56, B5R-57, B5R-59 | Rehabilitation spending order; habitat safeguards; structural and furniture doctrine (1.20.0) | LOCKED |
| P8O-02, GOV-10 | No new major features past the Phase 0D gate until it passes | SPEC (partial) |
| ROB-04 | Robot safety: no cloud-dependent stop, independent local stop | LOCKED |
| D8-26 to D8-32 | Dance8 Atlas (KA Initiate, RA Adapt, LA Express, TI Transition, DO Resolve; IR = reflect, integrate, regenerate, not a note) | LOCKED/SPEC (D8-29, D8-32 not built) |
| KIRTLED | Y of three 120 degree arms, 24 StrikeCells; KA SPIN, RA ROLL, LA FLIP (magenta), TI JUMP (gold), DO STOMP (teal); DASH FREEZE has no Atlas meaning | Canon (Dance8 entries) |

## Conflict Nodes (not resolved here)

| Node | Source A | Source B | Decision needed from the owner |
|---|---|---|---|
| CN-01 | The master audit prompt names **Architecture Moves Slow, Wisdom Moves Slow, Dot State, Night Shift, Power of Threes, Don't-overdevelop** as canon | Searched `lib/` and `docs/`: **no match** for those terms (Verified, grep, 11 Dec). The later habitat study does say "Architecture moves slow. Software moves fast." but that is proposed text, not canon | Which document is authoritative for each? Until named, reviewers must not treat them as repo canon |
| CN-02 | Same prompt defines **EDO as Execute, Delegate, Outsource** with numeric thresholds | TRI-14: EDO is never expanded in art, copy or interfaces. No Execute/Delegate/Outsource text found in canon. The habitat, structural and Hanwa studies all use E/D/O the same way | Is E/D/O a private operating rule (keep out of public copy) or a canon entry to add? |
| CN-03 | Privacy policy (`lib/legal-content.ts`) says uploads are deleted 30 days after upload | Nothing enforces it (audit finding R1) | Run and schedule the purge, or change the wording |
| CN-04 | Privacy policy names n8n | No code in this repo uses n8n (`docs/security/VENDORS.md`) | Confirm or remove |
| CN-05 | Privacy policy omits Netlify | Netlify hosts the site and holds every server secret | Add or confirm with counsel |
| CN-06 | AAR spec lists IR as "Reflect" | Canon: reflect, integrate, regenerate | Canon wins; spec text to be corrected |
| CN-07 | Atlas open item | Edmonton and Doha are registered nodes in no route | Assign or leave unrouted |
| CN-08 | An earlier review calls a rap album "The World Got Bars" | The rap album built here is titled *Broken Car, Golden Sky* | Owner names it; no canon impact |
| CN-09 (now OPEN as B5R-61) | Habitat study proposes **eight surface families (S01 to S08) and eight surface modes** (`docs/aim-b5r/PROGRAMMABLE_HABITAT.md`) | Canon B5R-27 (RESEARCH) has `DIGITAL_SURFACE_TIERS` 0 to 4 and room modes such as GAME_DAY, QUIET, EMERGENCY | Map the families onto the tiers, or keep the study as unreconciled research |
| CN-10 (now OPEN as GOV-41) | Hanwa study proposes a **new California nonprofit "Hanwa Inc."** | Owner's handoff says Hanwa Innovation Solutions is an **LLC pending revival**, preferred name "Inc." | Resolve entity status and name with an attorney before any filing; do not form both |
| CN-11 | Structural study names validation gates **G0 to G8** | G0 to G6 already mean AIM-B5R Phase 1 identity gates (`docs/aim-dataset/CONTRACT.md`) | Rename the structural gates (for example SG-0 to SG-8) before use |
| CN-12 | Structural study names engines **S01 to S08** | The habitat study uses S01 to S08 for surface families | Rename one set (for example SF-01 to SF-08 and SE-01 to SE-08) |
| CN-13 | Narrative study says Late8 already has **gates G1 to G4** (script and cast; voice; mix and licensing; transcript and publishing) | `docs/LATE8_AUDIOBOOK.md` requires only chapter `status: approved` and `rights: cleared`; no G1 to G4 found in `lib/` or `docs/`. Also overlaps the G1 to G6 AIM-B5R names (CN-11) | Confirm whether the gates exist elsewhere; if not, treat them as proposed and name them so they do not collide (for example LG-1 to LG-4) |
| CN-14 | Narrative study names its eight-dimension checklist **"Narrative Genome 8"** | "Genome" is G.A.T.E.S. G (canon) and the Dance8 Genome Loom | Rename (for example "Story Eight") or keep it a checklist with no Genome name |
| CN-15 | Narrative study names series **LAP, REye, Sonthera, Stuttr Spies**, crossover "G.A.T.E.S.: The Three Impossible Worlds", and a Stuttr pilot "Tunnel, Train, and the Teeth" | Repo has Sonthera and EDO EDO BOY only in `docs/DANCE8_SERIES.md`; LAP, REye, Stuttr Spies and the pilot title are not found. Using "G.A.T.E.S." as a series title overlaps the canon acronym | Owner confirms which worlds are registered; choose a different crossover title |
| CN-16 | Laugh8 addendum asked to append to a prior master prompt. The master prompt and three families (L1 to L3) were pasted later | Two different Volume 01 plans: Part 1 anthology "Eighty Thousand Dollars to Understand Shit" (8 tracks, 4 with text) vs the 8-volume plan where Volume 01 is "All That and a Bag of Chips". Laugh8 is not in canon or the Plate8 lane (P8O-06) | Owner picks one Volume 01 plan and confirms Laugh8 as a new Plate8-lane name |
| CN-17 | Laugh8 G.A.T.E.S. table expands EDO as **execute, delegate, outsource** (repeats CN-02) | TRI-14: EDO is never expanded in art, copy or interfaces | Not adopted; owner decides whether it stays a private working rule |
| CN-18 | Laugh8 anthology title contains profanity; this repository is public | No canon rule on titles; store and platform policies unknown | Owner chooses the public title before any listing; the repo docs only record the working title |
| CN-19 | Laugh8 proposes colours **magenta, gold, teal** for its three families | Canon KIRTLED already ties magenta to LA FLIP, gold to TI JUMP and teal to DO STOMP | Pick distinct colours or declare the reuse deliberate; canon move colours do not change |
| CN-20 | Laugh8 master prompt says do not mock disability or poverty | The owner's new parking sketch jokes about "financial disabilities" | Owner decides: rewrite, or accept as a mature-only exception |

## Precedence used

The most recent explicitly approved canon entry beats older discussion, generated art and unapproved proposals. Where unclear, a Conflict Node is opened and nothing is silently merged.
