# AIM Independent Intelligence Audit: consolidated external evidence (Tier A)

Generated from files 00 to 11 and 16 in this folder. Sanitized: no secrets, personal data, tenant or employer data. Do not edit by hand; edit the source files and run `bash build_consolidated.sh`.

---

<!-- source: 00_READ_ME_FIRST.md -->
# 00 READ ME FIRST: AIM Independent Intelligence Audit package

Handoff version **1.2.0-draft**, prepared 11 Dec 2026 and updated 12 Dec 2026 from `main` after PR 101. Draft for Daniel's review. Nothing here has been sent to any outside service.

## What this is

One neutral evidence base (files 01 to 11) and three reviewer prompts (12 to 14), so Gemini, ChatGPT and Microsoft Copilot can judge the same system independently. File 15 is the template for reconciling their answers. File 16 is the shortest path to a first paying customer. `HANDOFF_MANIFEST.json` indexes it all, and `CONSOLIDATED_EXTERNAL.md` is the one-file version to paste into a reviewer.

## Rules for every reader

1. **Read only.** Nothing in this package authorizes a code change, a canon change, a deploy, a purchase or a message to a customer.
2. **Evidence first.** Every claim is tagged **Verified** (read in the repo or run here), **Supplied** (stated by the owner, not checked), **Inferred**, or **Unknown**. Treat Unknown as unknown. Do not fill gaps.
3. **No agreement-as-proof.** If three reviewers agree on something the evidence does not show, it is still unverified.
4. **Do not expand scope.** Propose a new feature only after explaining why an existing capability cannot do the job.
5. **Daniel decides.** Reviewers recommend; the owner approves.

## What the reviewers cannot see

- They have no repository access unless Daniel grants it. Do not assume tests can be run.
- Live systems (Netlify, Supabase, Stripe, Tally, Gumroad, Resend) were **not** inspected. Payment, deploy and customer state are Unknown.
- Costs, subscriptions and revenue are not in the repo (file 09).
- The test count means the code does what its tests say. It does not mean a customer can buy and receive the service.

## Tiers

- **Tier A (this folder):** sanitized, minimum disclosure, safe to paste into an outside AI. The repository itself is public, so everything committed here must stay Tier A.
- **Tier B (not written):** private evidence such as account screens, cost statements, customer files and the unredacted history. Keep it off the repo. Nothing in Tier B was created.

## Not included, by design

Secrets and variable values, personal identifiers, tenant or resident data, employer or brokerage records and imagery (canon GOV-15, GOV-16), customer files, and third-party creative assets. Environment variables appear by name only.

## Reading order

`01` state, `02` canon, `03` inventory, `05` customer readiness, `06` triage, `08` risks, then the rest. Reviewers start from their own prompt (12, 13 or 14).

---

<!-- source: 01_AIM_EXECUTIVE_STATE.md -->
# 01 AIM executive state (as of 11 Dec 2026)

## One paragraph

AIM is a solo-operated stack with one narrow commercial offer under test: the **PropOps8 Operations Audit** ($497, listed in `lib/products.ts`) and the proposed **$199 Rent Roll Integrity Review**. The code for both is built and tested. **No payment link exists for the $199 review, and no confirmed revenue or customer count is in the repository (Unknown).** A very large amount of research, canon and creative work sits beside this, most of it unbuilt.

## Actual progress, proposed, and vision (kept separate)

| Layer | What | State | Evidence |
|---|---|---|---|
| Actual | Audit engine v1.1.0, Rent Roll review engine v1.0.0, delivery SOP, public sample page `/sample-review` | Built, tested, manually delivered | `lib/auditEngine.ts`, `lib/rentRoll/review.ts`, `docs/audit/RENT_ROLL_REVIEW_SOP.md`, `app/sample-review` |
| Actual | Default-deny API auth, secret scan, login throttle, safe fetch | Built, tested | `tests/routeAuth.test.ts`, `tests/secretScan.test.ts`, `tests/loginThrottle.test.ts`, `tests/safeFetch.test.ts` |
| Actual | Canon 1.19.0: 25 studies, 235 entries (159 LOCKED), hash-locked | Built | `lib/canon/`, `tests/canon.test.ts` |
| Actual | Replay harness and two fixture sets (ledger intake, audit report), 46 cases, none yet reviewed by the owner | Built; **held** until reviewed | `lib/canon/replay.ts`, `tests/fixtures/replay/` |
| Proposed | AIM-DIB v0.1 (five-layer drift boundary), Antipodal Reciprocity AAR-0.1, Ocular OI-12, Dance8 AVX, STUTTR PHASE | Specs and research, not canon-built | `docs/canon/AI_DRIFT.md`, `docs/aim-b5r/ANTIPODAL_RECIPROCITY.md`, canon GOV-36, GOV-37 |
| Vision | Robotics, digital twins, AI glasses, KIRTLED cybernetic dancer, 99% autonomy | Concept; ROB-04 safety rule is the only locked robotics gate | canon ROBOTICS entries |

## Business priorities (Supplied by the owner, recorded in the repo)

1. Revenue first: the $199 Rent Roll Integrity Review is the single revenue test; no new product builds before the first paying customer unless the owner asks (`docs/handoff/CHATGPT_UPDATE.md`).
2. Phase 0D defensibility gate: no new major features until its checklist passes (canon P8O-02, GOV-10; `docs/security/README.md`).
3. Calculations stay deterministic; AI explains and never decides (GOV-14).

## Resource constraints (Supplied)

One operator, limited budget. A hard $1 cap applies to live Pure AI tests. No deploy, billing change or paid API call without the owner's say-so. Exact spend is Unknown (file 09).

## What is blocking the first sale (Verified from the repo docs)

See `05_CUSTOMER_READINESS.md`. In short: payment link absent; written employment-terms confirmation absent; legal text silent on the review; 30-day upload deletion not enforced; old key in a public repo's history not confirmed revoked; restore test never run.

## Gate state

AIM-B5R Phase 1 identity gates: K1 PASS; K2 to K5 and F1 to F5 HOLD; G1 to G6 have rules but no evidence kit (`data/aim-b5r/phase1/out/gate_decisions.csv`, via `docs/PROJECT_STATE.md`). The Phase 0D gate has four rows still open (credential rotation, restore test, retention, plus the privacy-policy wording).

---

<!-- source: 02_CANONICAL_REGISTRY.md -->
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

---

<!-- source: 03_ECOSYSTEM_INVENTORY.md -->
# 03 Ecosystem inventory

States: **IV** implemented and verified (code plus passing tests) · **IP** implemented, partly verified · **PI** partial · **DA** documented and approved · **PR** proposed research · **UN** unknown, not inspected. "Verified" means read or run in the repo on 11 Dec 2026. No live system was inspected.

## A. Real estate, capital and operations

| Component | Kind | State | Evidence | Notes |
|---|---|---|---|---|
| Operations Audit ($497) | Commercial service | IV code; live flow UN | `lib/auditEngine.ts`, `app/audit`, `app/api/tally-webhook`, `lib/legal-content.ts` | Tally to upload to review to report. Payment and deploy state not checked |
| Rent Roll Integrity Review ($199) | Commercial service | IV code; **not sellable** (no payment link) | `lib/rentRoll/`, `docs/audit/RENT_ROLL_REVIEW_SOP.md`, `/sample-review` | Manual delivery by SOP |
| Recert tools / AR Auto Filler | Software | IP | `app/tools/recert`, `scripts/*.py` form fillers | Not inspected in depth; maturity UN |
| Vacancy calculator and diagnostics | Software | IP | `app/tools/vacancy-calculator`, `lib/diagnosticCalculators.ts` | Free lead magnet |
| Kits sold on Gumroad | Commercial | UN | `lib/products.ts` (names and prices only) | Sales data not in repo |
| AIM-B5R (acquisition, screening, FIS facade, weathering, continuity) | Software and research | IP / PI | `lib/b5r/` (31 files), `docs/aim-b5r/`, phase 1 data | Pilot gates: 1 PASS, 9 HOLD. Canon shows 13 B5R entries not built |
| Building Intelligence Records, density and tenant-risk intelligence | Research | PR / UN | `docs/aim-b5r/`, `docs/aim-dataset/CONTRACT.md` | No customer use shown |
| AIM Ocular (property inspection) | Research and proposals | PR | `docs/aim-b5r/AIM_OCULAR.md` | OI-12 is proposed, not canon |
| AIM Vault | Owner-only document vault | IP | `lib/vault/`, `vault/` | Owner-only; not customer-facing |

## B. Creative

| Component | Kind | State | Evidence | Notes |
|---|---|---|---|---|
| PURE AI (artist registry, rules v1.0.0) | Software | IV | `lib/pure/`, `tests/pure/`, `docs/PURE_AI.md` | $1 live-test cap |
| Dance8 (engine, Atlas LOD-0 registry, Ocular Director) | Software | IV for deterministic engine; Atlas LOD-1 not built | `lib/dance8/` (82 files), `tests/dance8/`, `docs/dance8/` | D8-29, D8-32 not built |
| STUTTR | Software | IP | `lib/stuttr/`, `scripts/stuttr` | Voice conversion on owner's machine |
| Plate8 (State8, Mate8, Skate8, Slate8, Late8) | Personal rig | IP | `app/plate8/`, `docs/PLATE8_SPEC.md` | `/api/yt` public (R4); Plate8 may write to the audit Supabase project until its own is set |
| Albums (four Suno, one rap, TWELVE EYES) | Creative assets | Exist as private artifact pages only | not in repo | Backup owed |

## C. Physical and architectural

G.A.T.E.S. architecture, AIModular, digital twins, Seamless Threads, AI glasses, digital dreads, modular staff, robotics, myCobot, KIRTLED cybernetic dancer, KIRTLED Hall: **PR or concept**. Canon has them as ideas and specs (Triadic, Robotics, Mobility domains). The only locked robotics gate is ROB-04. Nothing here is customer-relevant before the first paying customer.

Added 11 Dec 2026: **Programmable Habitat** (`docs/aim-b5r/PROGRAMMABLE_HABITAT.md`), **Structural Genome and Adaptive Furniture** (`docs/aim-b5r/STRUCTURAL_GENOME.md`) and a **proposed Hanwa nonprofit housing initiative** (analysis kept private): all **PR**, P2.

## D. Recent research and proposals (all **PR**)

OI-12 and TWELVE EYES, Dance8 AVX (eight cameras, 13 second STUTTR test), STUTTR PHASE, AAR-0.1 (`lib/geo/antipode.ts` is code, but the UI is unbuilt), AIM-DIB. None is canon-built.

## Omissions to check

Business accounts and subscriptions, domain and DNS ownership, brokerage and employer boundaries, the tenant-data policy beyond what `docs/security/` states, insurance, a trademark or IP registry (no registration evidence in the repo, so no protection should be claimed), backup of creative assets, and any customer or lead list (Unknown).

---

<!-- source: 04_ARCHITECTURE_AND_DEPENDENCIES.md -->
# 04 Architecture and dependencies

Sources: `docs/PROJECT_STATE.md` (machine-made), `docs/security/VENDORS.md`, `docs/audit/PROPOPS8_PRODUCTION_AUDIT_2026-10-10.md`. Not repeated here; this file only draws the boundaries.

## Stack (Verified)

Next.js 16.4.6, React 19.2.8, TypeScript 5, Node 22 on Netlify (`netlify.toml` builds `main`). Supabase (Postgres, private storage). Tally for intake and payment, Stripe behind Tally, Resend for email, Gumroad for kits. Some AI work runs only on the owner's computer (Anthropic photo screen, ElevenLabs, MediaPipe). Canon `lib/canon/` is plain TypeScript with a hash-locked test.

## Paid audit path (Verified in code; live behaviour Unknown)

```mermaid
flowchart LR
  A[Customer] --> B[Tally form + Stripe payment]
  B -->|signed webhook, HMAC checked first| C[/api/tally-webhook]
  C --> D[(Supabase: intakes, webhook claims)]
  C --> E[Expiring upload link]
  E --> F[(Private upload bucket)]
  F --> G[Owner review in /admin/review]
  G --> H[Deterministic audit engine v1.1.0]
  H --> I[Approved PDF in private report bucket]
  I --> J[Resend email to customer]
```

Boundaries: `/admin/*` and `/api/admin/*` require a signed admin cookie; every other API route is denied unless `tests/routeAuth.test.ts` lists it with a reason. AI writes nothing in the audit report (GOV-14).

## Rent Roll Review path

Manual and local: the owner runs `npm run rentroll -- <csv> --as-of <date>` on a tenant-name-free export saved in a git-ignored folder, checks each item, and emails the text. No web upload route exists for it. Retention is manual (SOP step 7).

## Canon and drift boundary (Verified)

Register to hash-locked test to `promotionDecision` (`lib/canon/rules.ts`) to replay harness (`lib/canon/replay.ts`) over fixtures. The harness is not wired into any live workflow. Registry JSON schemas exist only on an open pull request (#97) and are not on `main` at the commit this package describes.

## External dependencies and their gaps

| Dependency | Role | Gap |
|---|---|---|
| Supabase (audit project) | Data, storage | Free plan has no automatic backups and can pause (VENDORS gap 3); plan Unknown |
| Netlify | Hosting, secrets | Not named in privacy policy |
| Tally and Stripe | Intake, payment | The $199 payment path does not exist |
| Resend | Delivery | Domain and sender config UN |
| GitHub | Source | Repository is **public**; history holds one old Supabase secret key (finding C1) |
| n8n | Named in policy | Unused by this code |

## Technical duplication to examine (candidates, not conclusions)

- Two Supabase projects share one code path until `PLATE8_` variables are set.
- `docs/archive/` plus several one-off handoff notes overlap `PROJECT_STATE.md`.
- Product catalogue lives in `lib/products.ts`; the legal text in `lib/legal-content.ts` does not mention the $199 review.

## Not reviewed

Production database contents, live RLS policies (`sessions` table is not defined in the repo), Netlify settings, DNS, and the live site.

---

<!-- source: 05_CUSTOMER_READINESS.md -->
# 05 Customer readiness

Customer lifecycle: Discovery, Qualification, Purchase, Onboarding, Processing, Verification, Delivery, Feedback, Retention. Status words: **Ready**, **Manual**, **Blocked**, **Unknown**.

## Offer 1: Rent Roll Integrity Review ($199, proposed, not yet sellable)

| Stage | Status | Evidence |
|---|---|---|
| Target customer | Small property owners or operators with one property (Supplied) | SOP |
| Problem and deliverable | One rent-roll export in, one written list of items to double-check out. No savings estimate | SOP, engine v1.0.0 |
| Discovery | `/sample-review` (synthetic Sample Court file) | `app/sample-review` |
| Purchase | **Blocked**: no payment link | SOP "Before the first sale" 2 |
| Onboarding and intake | Manual: email, then CSV with tenant names removed | SOP steps 1 to 3 |
| Processing | Local deterministic run, human checks every item | SOP 4, 5 |
| Verification | Owner confirms each item against the file; nothing added that the engine did not find | SOP 5 |
| Delivery | Email text or PDF | SOP 6 |
| Feedback and retention | One-week follow-up; quote only with written permission | SOP 8 |
| Data protection | Local only; delete within 30 days | SOP 7 (manual) |

## Offer 2: Operations Audit ($497)

Built path Tally, upload, review, report (file 04). Public legal pages cover privacy, terms and refunds. Live purchase and delivery were **not tested here (Unknown)**. The audit's own repo review (10 Oct 2026) found the paid path well guarded.

## Blockers to the first $199 sale (Verified)

| # | Blocker | Who | Acceptance test |
|---|---|---|---|
| B1 | Payment link does not exist | Owner | A test payment shows in Stripe and the ledger Revenue tab |
| B2 | No written confirmation that selling this does not conflict with current employment (GOV-16) | Owner | Written note filed privately |
| B3 | `lib/legal-content.ts` has no mention of the Rent Roll Review (privacy and refund wording) | Owner, with counsel | Policy text covers it; linked from the offer |
| B4 | Upload deletion at 30 days is promised but not enforced (R1) | Owner | `scripts/security/purgeUploads.ts` dry run, `--delete`, schedule; record in the run log |
| B5 | Old Supabase secret key in public history (C1) not confirmed revoked; repo public (R3) | Owner | Key revoked in the dashboard; decision on visibility recorded |
| B6 | Restore test never run | Owner | Row added to `docs/security/RESTORE_TEST.md` |
| B7 | Migration 011, 20+ character admin password, rotated session secret | Owner | Confirmed done |

B3 matters even though the rent-roll files are handled locally, because the site's promises must match practice.

## Friction and risk of misleading claims to check

The legal text promises 30-day deletion that nothing enforces. The sample page uses synthetic data and should say so (it does, per the SOP). Any "savings" language is excluded by the SOP; keep it that way.

## Manual versus automated

The review is a **manually assisted service** with a deterministic engine, which is acceptable for a first sale. Do not build intake automation before a paying customer asks for it.

---

<!-- source: 06_DEVELOPMENT_TRIAGE.md -->
# 06 Development triage: Perfect, Preserve, Archive

Recommendations only. Each component has one primary destination. Nothing is deleted, disabled or moved by this file. Reduction questions applied: what problem, for whom, any customer evidence, can existing code do it, is it needed before the first paying customer, what happens if not built.

## P1 Perfect (customer phase)

| Item | Why | Acceptance test | Blocker | Effort (estimate) | Definition of done |
|---|---|---|---|---|---|
| Rent Roll Integrity Review offer | The one revenue test | Test purchase, delivery of the sample as if real | B1 to B3 | Hours, owner-side | Paid, delivered and recorded once |
| Operations Audit path | Existing paid offer | End-to-end test with a synthetic file (`npm run e2e:audit` exists) | Live state Unknown | Hours | Test intake delivered; run logged |
| Privacy, retention and legal wording | Promise must match practice | R1 purge run; B3 text | B3, B4 | Hours plus counsel | Policy matches behaviour |
| Security gate (Phase 0D) | Public repo, old key, no restore test | Rows in `docs/security/README.md` marked Done | B5, B6, B7 | About 45 minutes (per that file) | All rows Done |
| Fixture review (46 `reviewed:false` cases) | Without it the drift gate can only hold | Owner checks the 17 hard cases first | Owner time | Hours | Cases marked reviewed |

## P2 Preserve (activate only on a trigger)

| Item | Activation trigger |
|---|---|
| AIM-B5R pilot gates and screens | First sale made and a B5R customer or pilot lead exists |
| AIM-DIB (GOV-36) and further replay fixtures | A second live workflow exists that needs a promotion gate |
| Dance8 engine, Atlas LOD-1, Ocular Director | Revenue funds creative time, or a licensing lead appears |
| PURE AI, STUTTR, Plate8 rig | Same as Dance8; keep running as personal tools |
| OI-12, TWELVE EYES, Dance8 AVX, AAR-0.1 and its Node Explorer | A named customer use, or owner authorization with budget |
| Recert tools, vacancy calculator, Gumroad kits | Keep as lead magnets; no new build |
| Registry JSON schemas (PR #97, merged) | Done; no further trigger |
| Programmable Habitat and Structural Genome studies | A validated customer need, approved research budget or funded project with a qualified engineer; digital visualization and leak monitoring first |
| Hanwa nonprofit housing initiative (analysis kept private) | Entity status resolved (CN-10), counsel review, owner approval; no grant-funded transfer of AIM intellectual property |

## P3 Archive (recommend, owner approves)

| Item | Reason | Recovery |
|---|---|---|
| Superseded one-off handoff and status notes in `docs/` that duplicate `PROJECT_STATE.md` | Duplication | Already in `docs/archive/` pattern |
| Hardware concepts (glasses, digital dreads, modular staff, myCobot, cybernetic dancer) as active work | No validated use case or budget | Stay in canon as concepts; list in file 10 |
| Plate8 monitoring and old phase notes already archived | Superseded | `docs/archive/` |
| `feat/registry-schemas` remote branch | Stale; replaced by `feat/registry-schemas-v2` | Delete the branch only on owner approval |

## Development freeze boundary (proposal)

Freeze starts when the first $199 review is paid and delivered, or on a date the owner sets. During the freeze only these are active: (1) customer-delivery blockers, (2) critical correctness, security, privacy and compliance fixes, (3) changes with a measured customer or time-saving benefit. Everything else waits in file 10 or 11. This keeps the broader vision and stops it from consuming sales time.

---

<!-- source: 07_EVIDENCE_AND_TEST_REPORT.md -->
# 07 Evidence and test report

## What was run (Verified, 11 Dec 2026)

`npm run verify` (typecheck, lint, tests) on `main` at commit `d08acfb`: **650 tests, 650 pass, 0 fail, 0 skipped; lint reported no errors.** Run in a private cloud workspace, not on the live site. The test files are under `tests/`, `tests/dance8/` and `tests/pure/`.

## What the tests do and do not prove

| Proves | Does not prove |
|---|---|
| Engines give the same output for the same input (golden files) | Anyone has bought or received a report |
| Every API route is denied unless listed (`tests/routeAuth.test.ts`) | The live site's settings, DNS or deploy are correct |
| Webhook signature, admin cookie, login throttle, safe fetch behave as coded | Supabase live policies; the `sessions` table is not in the repo |
| No tracked secret in current files (`tests/secretScan.test.ts`) | The old key in history is revoked |
| Canon hash lock and registry schema checks | The canon content is right; the owner decides that |
| Replay harness logic and 46 fixture cases replay cleanly | The fixture answers are correct: all 46 are `reviewed:false` |
| Deletion window in code equals the published 30 days (`tests/retention.test.ts`) | Anything is actually deleted: the job is not scheduled |

## Other evidence read

`docs/PROJECT_STATE.md`, `docs/security/*` (roles, data classes, vendors, incident runbook, restore test), `docs/audit/*` (production audit 10 Oct 2026, SOP), `docs/handoff/*`, canon files, `lib/products.ts`, `lib/legal-content.ts`, and `package.json`. Pull requests #97 (registry schemas and audit fixtures) and #98 (this package) have since merged; `main` plus the later docs-only branches passes **665 of 665**.

## Readiness scores (an assessment convention, not AIM canon)

Scale 0 to 5: 0 nothing, 1 concept, 2 partial, 3 works with known gaps, 4 complete and verified in the repo, 5 verified with real customers. UNKNOWN where there is no evidence. Scored separately; not averaged.

| Dimension | Rent Roll Review (customer service) | Audit path (production software) | Canon and replay (approved development) | Dance8, OI-12, hardware (research and concepts) |
|---|---|---|---|---|
| Customer necessity | UNKNOWN | UNKNOWN | n/a | n/a |
| Functional completeness | 4 | 4 | 3 | 1 to 2 |
| Reliability | 3 | UNKNOWN (live) | 3 | UNKNOWN |
| Security and privacy | 2 | 3 | n/a | n/a |
| Commercial readiness | 1 | UNKNOWN | n/a | 0 |
| Operational simplicity | 3 | UNKNOWN | 3 | UNKNOWN |
| Canonical compliance | 3 | 3 | 4 | UNKNOWN |
| Cost efficiency | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Maintainability | 3 | 3 | 4 | UNKNOWN |
| Evidence quality | 3 | 3 | 4 | 2 |

Why the low cells: the review has no payment link (commercial 1); retention is unenforced and the repo history holds an old key (security 2). A passing security-critical gate is required regardless of any number above.

## Evidence coverage

Read directly: repository files above. Not read: production systems, customer data (none supplied), cost records, other repositories, earlier private conversations beyond what the repo records. Coverage of the repo is partial: large areas (`lib/dance8`, `lib/b5r`) were inventoried by structure and tests, not audited line by line.

## Untested areas

Live purchase and email delivery, production RLS, backups and restore, retention job, deploy preview builds, accessibility, browser behaviour of the sample page, and every proposed feature.

---

<!-- source: 08_RISK_AND_CONFLICT_REGISTRY.md -->
# 08 Risk and conflict registry

Severity: Critical, High, Medium, Low, Research. A failed critical security, privacy or legal gate cannot be offset by a good test count.

| ID | Area | Risk | Severity | Evidence | Mitigation | Owner action |
|---|---|---|---|---|---|---|
| RK-01 | Security | Old Supabase secret key (finding C1) remains in git history of a public repo | Critical until confirmed revoked | `docs/security/README.md`, audit C1 | Revoke the key; decide on private repo | Yes |
| RK-02 | Privacy | 30-day deletion promised, not enforced (R1) | High | `docs/security/README.md` | Run `scripts/security/purgeUploads.ts`, schedule | Yes |
| RK-03 | Legal | Employment-terms conflict not confirmed in writing; GOV-16 | High | SOP, canon GOV-16 | Written confirmation; no employer-linked customers or data | Yes |
| RK-04 | Legal | Policy text omits the $199 review, Netlify, and names unused n8n | Medium | `lib/legal-content.ts`, VENDORS | Counsel review | Yes |
| RK-05 | Reliability | Restore test never run; Supabase plan and backups Unknown | High | RESTORE_TEST.md, VENDORS gap 3 | Run once, then quarterly | Yes |
| RK-06 | Commercial | No payment link; no customer or revenue evidence | High | SOP; repo has no revenue record | Create link; track in ledger | Yes |
| RK-07 | Security | Admin: shared password, stateless 12 h cookie; migration 011 not confirmed run | Medium | Audit M3 | 20+ character password, rotate secret, run 011 | Yes |
| RK-08 | Security | `/api/yt` public and spends quota (R4) | Low | Audit L2 | Gate with admin cookie | Later |
| RK-09 | IP | No evidence of trademark, patent or copyright registration. Public repo exposes all code | Medium | None found | Do not claim protection; decide visibility | Yes |
| RK-10 | Canonical | Doctrines named in the master prompt not found in repo canon (CN-01, CN-02) | Medium | file 02 | Name the authoritative source | Yes |
| RK-11 | Engineering | Fixtures captured from current engine, unreviewed; could freeze a bug as expected | Medium | `docs/canon/AI_DRIFT.md` | Owner reviews hard cases first | Yes |
| RK-12 | Process | Stacked pull requests lost twice when a base branch was deleted | Low | GitHub history (#92, #95, #96) | Merge in order; keep base branches until merged | No |
| RK-13 | Scope | Large unbuilt research surface competes with the first sale | High | file 03, canon not_built counts | Development freeze (file 06) | Yes |
| RK-15 | Legal | Hanwa nonprofit plans could blur charitable and private benefit if funds or grant-built IP flow to AIM; entity status unresolved | High if pursued | CN-10, studies filed 11 Dec | Attorney first; keep the two separate; no filing until resolved | Yes |
| RK-16 | Safety | Structural and furniture-automation studies contain assumed loads and illustrative budgets that could be mistaken for engineering | Medium | `docs/aim-b5r/STRUCTURAL_GENOME.md` | Marked not-engineering; no build without a licensed engineer | No |
| RK-14 | Financial | Spend and subscriptions Unknown | Medium | file 09 | Fill the table | Yes |

## Conflict Nodes

See `02_CANONICAL_REGISTRY.md`, CN-01 to CN-08.

## Separation rules (restated)

Property data and media never merge (GOV-15). No employer data, property, residents or imagery (GOV-16). The review service never reads or repeats tenant names. External AI tools receive only sanitized or synthetic material.

---

<!-- source: 09_RESOURCE_AND_COST_REPORT.md -->
# 09 Resource and cost report

**The repository holds no cost, subscription or revenue records. Every amount below is Unknown until the owner fills it in.** Nothing here is estimated or invented. Revenue, gross commission, operating profit, personal income and development capital are separate lines and must not be mixed.

## Services the code depends on (names from `docs/security/VENDORS.md`)

| Service | Used for | Plan and monthly cost | Needed before first sale? | Verdict to confirm |
|---|---|---|---|---|
| Supabase (audit project) | Intakes, storage, reviews | Unknown | Yes for the $497 audit; not for the $199 manual review | Keep; check backups |
| Supabase (Plate8 project) | Personal rig | Unknown | No | Pause or merge candidate |
| Supabase (AIM Vault) | Owner documents | Unknown | No | Keep, owner-only |
| Netlify | Hosting | Unknown | Yes | Keep |
| Tally and Stripe | Intake and payment | Unknown (Stripe fees per sale) | Yes | Keep |
| Resend | Email delivery | Unknown | Yes for the audit | Keep |
| Gumroad | Kits | Unknown (fees per sale) | No | Keep as is |
| Domain and DNS | propops8.com | Unknown | Yes | Keep |
| GitHub | Source | Unknown | Yes | Keep |
| Anthropic API | Owner photo screen | Unknown | No | Pause unless needed |
| ElevenLabs | Voice conversion | Unknown | No | Pause candidate |
| Kling, Google Gemini, Suno | Creative generation | Unknown | No | Pause candidate |
| Cloudflare R2 | Audiobook | Unknown | No | Pause candidate |
| AI assistant memberships (ChatGPT, Claude, Gemini) | Development and review | Unknown | Review phase only | Keep the three; skip Copilot |

## Proposed spending rules (assessment, not canon)

1. No new subscription or hardware until the first paid customer is recorded, unless it removes a customer-delivery blocker.
2. Live AI tests stay under the existing $1 cap.
3. Use included credits before buying more.
4. Each recurring cost gets an owner and a reason; anything with no customer-phase use is paused, not deleted.

## To fill in (owner)

Monthly total, annual renewals, per-sale fees, per-sale delivery minutes (the ledger already tracks delivery minutes and fees per review), and the gross margin of one $199 review. Without those numbers, a margin figure would be invented, so none is given.

---

<!-- source: 10_FUTURE_UPGRADE_VAULT.md -->
# 10 Future upgrade vault

A preserved item is **not** a development commitment. Each has an activation condition and the dependencies to keep intact. Sources are in the repo unless noted.

| Item | State | Preserve | Activation condition | Keeps depending on |
|---|---|---|---|---|
| AIM-DIB v0.1 | SPEC (GOV-36) | `docs/canon/AI_DRIFT.md`, replay harness, fixtures | A second live workflow needs a promotion gate and the first fixtures are owner-reviewed | `lib/canon/rules.ts`, `lib/canon/replay.ts` |
| Antipodal Reciprocity AAR-0.1 and Node Explorer | Proposed | `docs/aim-b5r/ANTIPODAL_RECIPROCITY.md`, `lib/geo/antipode.ts` (10 tests) | A named use case plus owner approval; civil-time handling designed first | NOAA solar approximation; no inference of human activity |
| Ocular OI-12 (Memory, Perception, Reasoning, Resilience) | Proposed research | Spec text, `docs/aim-b5r/AIM_OCULAR.md` | A property-inspection customer asks for it | Evidence and provenance rules; O-08 stays an inference |
| TWELVE EYES album | Creative asset | Private artifact page (needs backup) | Release decision by the owner | OI-12 vocabulary |
| Dance8 AVX (eight cameras, 13 second STUTTR test) | Proposed, unbuilt | Paper text | Creative budget or licensing lead | Dance8 engine, STUTTR, original audio master kept intact |
| Dance8 Atlas LOD-1 and Perform mode | Specified, not built | `docs/dance8/ATLAS.md`, D8 entries | Revenue funds creative build time | LOD-0 registry, Kirtled and Dance8 validators |
| KIRTLED hardware: physical pad, glow switch, cybernetic dancer | Concept | Canon entries | Validated use, authorized budget, independent safety controls (ROB-04) | 24 fixed StrikeCells, Y of three arms |
| KCP-0 simulator, exercise device | Idea | Notes only | Owner request | n/a |
| Digital twins, EDO Droid, AI glasses, digital dreads, modular staff | Concept | Canon and memory notes | Validated use case and budget | Canon safety gates |
| AIM-B5R screens, Phase 1 gates G1 to G6 | Partly specified | `docs/aim-dataset/CONTRACT.md`, `data/aim-b5r/phase1/` | First sale made and an acquisition workflow is chosen | Source registry, signed gate decisions |
| Additional replay fixtures (B5R screens, Dance8 decisions) | Not built | Pattern in `lib/canon/replay.ts` | The workflow itself goes live | Reviewed cases |
| Programmable Habitat (six-surface room, eight surface families, privacy-first sensing) | Safeguards canon (B5R-57), rest research (P2) | `docs/aim-b5r/PROGRAMMABLE_HABITAT.md` | Customer need, research budget or operating benefit; start with digital visualization | Canon B5R-27 tiers (CN-09), GOV-15, GOV-16, life safety independent of displays |
| Structural Genome and Adaptive Furniture | Doctrine canon (B5R-59), rest research (P2); not engineering | `docs/aim-b5r/STRUCTURAL_GENOME.md` | Funded project with a licensed engineer | Rename gates and codes first (CN-11, CN-12); deterministic furniture control, ROB-04 |
| Late8 narrative intelligence (text-first editorial workflow, seven series, rubric) | Proposed research (P2); nothing canon, nothing built | `docs/late8/NARRATIVE_INTELLIGENCE.md` | Owner chooses a first series after the first paying customer; manuscript approval before any voice | none (no software) |
| Laugh8 recursive comedy addendum (four techniques, Volume 01) | Proposed creative material (P2); master prompt and three families received 12 Dec | `docs/late8/LAUGH8_RECURSIVE_COMEDY.md` | Owner picks the Volume 01 plan, resolves colours (CN-19) and sketch flags (CN-20), title decision | none (no software) |
| Hanwa nonprofit housing initiative | Canon GOV-38, GOV-40 locked; legal form open (GOV-41) | Private analysis; not in this repository | Attorney review, entity decision, owner approval | Separation from AIM: no grant-funded transfer of AIM IP, conflict-of-interest rules, GOV-16 |
| Plate8 monitoring (P8O-04) | SPEC | `app/plate8/monitoring` | After the Phase 0D gate | Own Supabase project |

Rule: before any item is activated, restate the reduction questions (file 06) and get the owner's written approval.

---

<!-- source: 11_ARCHIVE_INDEX.md -->
# 11 Archive index

Archiving is a label, not a deletion. Nothing here authorizes removing production code, disabling a function, or discarding intellectual property.

## Already archived in the repo

`docs/archive/` holds eight dated notes: admin review backend, calculators v2, infographics page, three Plate8 phase notes, 16 Oct handoff notes, and LVN posters round 6 (all 2026-09 and 2026-10). Why: superseded by `docs/PROJECT_STATE.md`, canon and current specs. Recover by reading the file; no migration needed.

## Proposed for archive (owner decides)

| Item | What it was | Why archive | Superseded by | Useful as research? | Recovery |
|---|---|---|---|---|---|
| Remote branch `feat/registry-schemas` | Early registry schema attempt | Replaced after a push was blocked | `feat/registry-schemas-v2`, PR #97 | No | Re-create from #97 |
| Any scratch branch from the stacked pull requests | Working branches | Merged or closed | `main` | No | Git history |
| Earlier album versions (v1 pages) | First TWELVE EYES and bonus-less album 2 | Replaced by v2 | Current artifact pages | Yes, as drafts | Local backups noted below |
| Old color proposal for the Atlas (red, green, yellow, blue, orange) | An early ChatGPT proposal | Rejected by canon D8-26 | Atlas colors in canon | No | n/a |
| Boards expanding G.A.T.E.S. otherwise | Old concept boards | Retired by TRI-13, TRI-14 | Locked expansion | No | `lib/canon/vocab.ts#RETIRED_EXPANSIONS` |

## Not archived

Anything in files 03 and 10 marked Preserve, and anything with unregistered intellectual property value. The six album pages exist **only** as private artifact pages (and two v1 backups on the working machine); they are not archived anywhere durable and should be backed up privately, not in this public repository.

---

<!-- source: 16_CUSTOMER_PHASE_EXECUTION_PLAN.md -->
# 16 Customer phase execution plan

Minimum path to a first paying customer. **Three priorities only.** Each is owner-side; none needs new code.

## Priority 1: Make the $199 offer legitimately sellable (this week)

1. Confirm in writing that selling this service does not conflict with current employment (GOV-16), and do not sell to anyone known through work.
2. Create the $199 payment link (same Stripe account as the audit).
3. Check the refund and privacy wording covers the review (`lib/legal-content.ts` does not mention it); get counsel to confirm.

**Done when:** a test payment appears in Stripe and the ledger, and the legal pages match the offer.

## Priority 2: Close the security and privacy gate (about 45 minutes, per `docs/security/README.md`)

1. Confirm the old Supabase key (finding C1) is revoked; decide whether to make the repository private.
2. Run the upload purge dry run, then `--delete`, then schedule it (R1).
3. Run the restore test once and record it. Run migration 011, set a 20+ character admin password, rotate the session secret.

**Done when:** every row of the Phase 0D checklist says Done.

## Priority 3: Deliver one review end to end

1. Use the SOP (`docs/audit/RENT_ROLL_REVIEW_SOP.md`) with the first request from a stranger or a friendly owner who knows the terms.
2. Record delivery minutes, fees and the owner's one-week feedback in the ledger.
3. Review the 17 hard fixture cases while waiting, so the drift gate can eventually clear a change.

**Done when:** one paid, delivered, recorded review exists.

## Freeze boundary

From the start of Priority 1, only customer-delivery blockers, critical correctness, security, privacy and compliance fixes, and measured efficiency gains are active. Everything else is in files 10 and 11.

## 30-day view (decision brief)

1. Built: two engines, security guards, canon, replay harness. 2. Ready: code, not the offer. 3. Blocking: payment link, legal text, employment terms, retention, restore test, key. 4. Perfect: the $199 offer and the security gate. 5. Preserve: file 10. 6. Archive: file 11. 7. Stop: new subscriptions without a paying customer. 8. Stop: new products and unbuilt hardware. 9. Most valuable action: priority 1. 10. The three priorities above.
