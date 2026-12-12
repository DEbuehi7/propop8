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
