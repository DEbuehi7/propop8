# Documents

Every document in this repository, by area. Start with **Current state**.
`tests/projectState.test.ts` fails when a new document is added without a
line here, so this list stays complete.

Status words:
- **Current:** kept up to date.
- **Reference:** stable background.
- **Generated:** made by code; do not edit by hand.
- **Archive:** a dated record, kept for history and no longer maintained.

## Current state

| Document | What it is | Status |
|---|---|---|
| [PROJECT_STATE.md](PROJECT_STATE.md) | Versions, routes and who can reach them, environment variable names, migrations, canon build status, pilot gates (GOV-18) | Generated (`npm run state`) |
| [../README.md](../README.md) | One-page map of the repo: what it is, how to run and check it | Current |
| [../CLAUDE.md](../CLAUDE.md) | Stop rules for every session | Current |
| [../AGENTS.md](../AGENTS.md) | Next.js version note for coding agents (written by `next dev`) | Generated |

## Canon (locked doctrine)

| Document | What it is | Status |
|---|---|---|
| [canon/README.md](canon/README.md) | What the canon is, decisions by version, what is still open, change log | Current |
| [canon/AI_DRIFT.md](canon/AI_DRIFT.md) | AI drift and the deterministic boundary: GOV-32 to GOV-37, what is locked, spec, research and built | Current (canon 1.19.0) |
| [canon/REGISTER.md](canon/REGISTER.md) | Every canon entry with its sources and where it lives | Generated (canon tests) |
| [canon/CHATGPT_PROMPT.md](canon/CHATGPT_PROMPT.md) | The brief to paste into ChatGPT for studies and canon updates, with the site-fit check | Current (checked by tests/b5rSite.test.ts) |

## AIM-B5R (real-estate intelligence)

| Document | What it is | Status |
|---|---|---|
| [aim-dataset/CONTRACT.md](aim-dataset/CONTRACT.md) | Dataset contract: tables, allowed values, gates G0–G6, evidence rules | Reference (draft contract) |
| [../data/aim-b5r/phase1/README.md](../data/aim-b5r/phase1/README.md) | Phase 1 identity kit for the Kern/Fresno pilot (G0) | Current |
| [aim-b5r/PROGRAMMABLE_HABITAT.md](aim-b5r/PROGRAMMABLE_HABITAT.md) | Proposed research: programmable surfaces, privacy-first sensing (P2, not canon) | Proposed (11 Dec 2026) |
| [aim-b5r/STRUCTURAL_GENOME.md](aim-b5r/STRUCTURAL_GENOME.md) | Proposed research: structural bay, adaptive furniture (P2, not engineering) | Proposed (11 Dec 2026) |
| [aim-b5r/PHOTO_SCREEN.md](aim-b5r/PHOTO_SCREEN.md) | Photo screen: photos in, a first-look report out | Current |
| [aim-b5r/FACADE_INTELLIGENCE.md](aim-b5r/FACADE_INTELLIGENCE.md) | Façade Intelligence System: audit, rules, E/S/C register, next decision | Current |
| [aim-b5r/CONTEXT_DIGNITY.md](aim-b5r/CONTEXT_DIGNITY.md) | Context & Dignity Engine study: how it fits canon, conflicts, checked numbers, the Atlantic atlas review | Research (canon 1.8.0, proposed) |
| [aim-b5r/ANTIPODAL_RECIPROCITY.md](aim-b5r/ANTIPODAL_RECIPROCITY.md) | AIM Antipodal Reciprocity: antipode and solar geometry module, pair record, review notes, what is not built | Research (proposed AAR-0.1, not canon) |
| [aim-b5r/WEATHERING.md](aim-b5r/WEATHERING.md) | Weathering layer: shearing layers, the ISO 15686 factor method, condition grades, when work falls due | Current (canon B5R-55, locked 1.11.0) |
| [aim-b5r/DESIGN_CONTINUITY.md](aim-b5r/DESIGN_CONTINUITY.md) | Design continuity: every applicable canon rule answered, every change between versions logged | Current (canon GOV-31, locked 1.13.0) |
| [aim-b5r/AIM_OCULAR.md](aim-b5r/AIM_OCULAR.md) | The AIM-OCULAR boards checked against canon: as drawn (KILL) and reframed (complete) | Current (concept, AIMV-101 and 102) |
| [aim-b5r/ROBOTICS_CIVIC_BOARDS.md](aim-b5r/ROBOTICS_CIVIC_BOARDS.md) | Robotics and civic boards (Mover, Aero, OVO; Eon Lab; Sky-Slot; Roseline) checked against canon | Current (concept, AIMV-117 to 130) |
| [aim-b5r/SCENE_COMPILER.md](aim-b5r/SCENE_COMPILER.md) | AIM Scene Compiler v2.0 and deliverable modes D1–D5 for site visualization, checked against canon; first use Maguire Gardens (concept) | Proposed (29 Dec 2026, not canon) |
| [aim-b5r/RESEARCH.md](aim-b5r/RESEARCH.md) | The research and development segment | Reference |
| [aim-b5r/visual-archive/README.md](aim-b5r/visual-archive/README.md) | Concept image archive (never evidence) | Reference |
| [../aim-b5r-engine/README.md](../aim-b5r-engine/README.md) | Python reference engine and weekly data job | Reference |

## PropOps8 (audit and recert products)

| Document | What it is | Status |
|---|---|---|
| [../TALLY-SETUP.md](../TALLY-SETUP.md) | Tally form fields the code depends on | Current |
| [audit/PROPOPS8_PRODUCTION_AUDIT_2026-10-10.md](audit/PROPOPS8_PRODUCTION_AUDIT_2026-10-10.md) | Production audit of 10 Oct 2026 and its findings | Archive (findings tracked in security/README.md) |
| [audit/RENT_ROLL_REVIEW_SOP.md](audit/RENT_ROLL_REVIEW_SOP.md) | Delivery procedure for the $199 Rent Roll Integrity Review (ledger P001) | Current |
| [../LINT-TODO.md](../LINT-TODO.md) | React-compiler lint decisions | Current |

## Security and data protection (Phase 0D)

| Document | What it is | Status |
|---|---|---|
| [security/README.md](security/README.md) | The Phase 0D gate checklist, findings and owner steps | Current |
| [security/ROLES.md](security/ROLES.md) | Who can do what | Current |
| [security/DATA_CLASSES.md](security/DATA_CLASSES.md) | Privacy class of every kind of data | Current |
| [security/VENDORS.md](security/VENDORS.md) | Vendors and subprocessors | Current |
| [security/INCIDENT_RUNBOOK.md](security/INCIDENT_RUNBOOK.md) | What to do when something goes wrong | Current |
| [security/RESTORE_TEST.md](security/RESTORE_TEST.md) | How to prove a backup restores, and the record | Current (never run yet) |
| [../vault/README.md](../vault/README.md) | AIM Vault: owner-only document storage, its own Supabase project | Reference |

## Plate8, Dance8, Stuttr, Late8 (media, kept apart from property data: GOV-15)

| Document | What it is | Status |
|---|---|---|
| [PLATE8_SPEC.md](PLATE8_SPEC.md) | Plate8 canonical spec | Reference |
| [DANCE8_SPEC.md](DANCE8_SPEC.md) | Dance8 motion spec | Reference |
| [DANCE8_REACTION_LAYER.md](DANCE8_REACTION_LAYER.md) | Dance8 visual reaction layer: Genome Loom, Algorithmic Cypher, Resonance Chamber overlays from Stuttr's feature track | Current (canon D8-25, SPEC) |
| [DANCE8_SERIES.md](DANCE8_SERIES.md) | The next six music videos: slate, what every film keeps, the virtual facility, album wall packs, the four reference boards, checked against canon | Current (proposal of 13 Nov 2026, not canon) |
| [DANCE8_OCULAR_DIRECTOR.md](DANCE8_OCULAR_DIRECTOR.md) | The Ocular Director camera grammar (one, three or nine cells on the music), checked against canon and mapped to what Dance8 has | Current (proposal of 15 Nov 2026, not canon) |
| [dance8/KIRTLED_PRODUCTION_STACK.md](dance8/KIRTLED_PRODUCTION_STACK.md) | KIRTLED LIVE and CINEMA: AIM owns the world and artists, outside video tools on free trial, scored through G.A.T.E.S., checked against canon | Approved plan (26 Dec 2026, not canon) |
| [../scripts/dance8/kirtled_split/README.md](../scripts/dance8/kirtled_split/README.md) | KIRTLED split screen: a dancer's Kling clips retimed to a song beside a wireframe from her tracked joints, with pad cells lit on contact (offline preview tool) | Current |
| [dance8/characters/siren/SIREN.md](dance8/characters/siren/SIREN.md) | Siren's locked look: the one reference image and the prompt line for every Siren board and Kling take | Current (locked by the owner, 5 Dec 2026) |
| [dance8/STUDIO.md](dance8/STUDIO.md) | Dance8 studio: the local-only page for songs, clips (approve/retire), renders and KIRTLED previews | Current |
| [dance8/CYBERNETIC_PLAYER.md](dance8/CYBERNETIC_PLAYER.md) | Kirtled Cybernetic Player: the engineering study and concept boards, checked against canon (D8-33 to D8-36) | Current (research and concept, not built) |
| [dance8/ATLAS.md](dance8/ATLAS.md) | Dance8 Atlas (KIRTLED Global Resonance Network): the locked node registry, five expressions plus IR, routes, modes and open questions (canon D8-26 to D8-32) | Current (locked, 1.17.0) |
| [handoff/CLAUDE_NEXT_SESSION.md](handoff/CLAUDE_NEXT_SESSION.md) | Handoff prompt to start the next Claude session up to date | Current (7 Dec 2026) |
| [handoff/CHATGPT_UPDATE.md](handoff/CHATGPT_UPDATE.md) | Update prompt for ChatGPT: Atlas decisions and current facts | Current (7 Dec 2026) |
| [handoff/GEMINI_UPDATE.md](handoff/GEMINI_UPDATE.md) | Update prompt for Gemini: Atlas, Siren video rules, research rules | Current (7 Dec 2026) |
| [handoff/aim-audit-2026-12/00_READ_ME_FIRST.md](handoff/aim-audit-2026-12/00_READ_ME_FIRST.md) | Independent audit package: evidence, three reviewer prompts, customer-phase plan (Tier A, draft) | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/01_AIM_EXECUTIVE_STATE.md](handoff/aim-audit-2026-12/01_AIM_EXECUTIVE_STATE.md) | Audit package: executive state, actual vs proposed vs vision | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/02_CANONICAL_REGISTRY.md](handoff/aim-audit-2026-12/02_CANONICAL_REGISTRY.md) | Audit package: canon pointers, versions, conflict nodes CN-01 to CN-08 | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/03_ECOSYSTEM_INVENTORY.md](handoff/aim-audit-2026-12/03_ECOSYSTEM_INVENTORY.md) | Audit package: component inventory and implementation state | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/04_ARCHITECTURE_AND_DEPENDENCIES.md](handoff/aim-audit-2026-12/04_ARCHITECTURE_AND_DEPENDENCIES.md) | Audit package: boundaries, data flows, dependencies | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/05_CUSTOMER_READINESS.md](handoff/aim-audit-2026-12/05_CUSTOMER_READINESS.md) | Audit package: customer journey, blockers B1 to B7, acceptance tests | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/06_DEVELOPMENT_TRIAGE.md](handoff/aim-audit-2026-12/06_DEVELOPMENT_TRIAGE.md) | Audit package: Perfect, Preserve, Archive triage and freeze boundary | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/07_EVIDENCE_AND_TEST_REPORT.md](handoff/aim-audit-2026-12/07_EVIDENCE_AND_TEST_REPORT.md) | Audit package: what was run, what it proves, readiness scores | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/08_RISK_AND_CONFLICT_REGISTRY.md](handoff/aim-audit-2026-12/08_RISK_AND_CONFLICT_REGISTRY.md) | Audit package: risk register RK-01 to RK-14 | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/09_RESOURCE_AND_COST_REPORT.md](handoff/aim-audit-2026-12/09_RESOURCE_AND_COST_REPORT.md) | Audit package: cost table (amounts unknown, owner to fill) | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/10_FUTURE_UPGRADE_VAULT.md](handoff/aim-audit-2026-12/10_FUTURE_UPGRADE_VAULT.md) | Audit package: deferred items and activation conditions | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/11_ARCHIVE_INDEX.md](handoff/aim-audit-2026-12/11_ARCHIVE_INDEX.md) | Audit package: archived and proposed-for-archive items | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/12_GEMINI_REVIEW_PROMPT.md](handoff/aim-audit-2026-12/12_GEMINI_REVIEW_PROMPT.md) | Audit package: Gemini architecture review prompt | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/13_CHATGPT_REVIEW_PROMPT.md](handoff/aim-audit-2026-12/13_CHATGPT_REVIEW_PROMPT.md) | Audit package: ChatGPT customer and strategy review prompt | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/14_COPILOT_REVIEW_PROMPT.md](handoff/aim-audit-2026-12/14_COPILOT_REVIEW_PROMPT.md) | Audit package: Copilot engineering review prompt | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/15_REVIEW_CONSOLIDATION_TEMPLATE.md](handoff/aim-audit-2026-12/15_REVIEW_CONSOLIDATION_TEMPLATE.md) | Audit package: template for reconciling the three reviews | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/16_CUSTOMER_PHASE_EXECUTION_PLAN.md](handoff/aim-audit-2026-12/16_CUSTOMER_PHASE_EXECUTION_PLAN.md) | Audit package: three priorities to the first paying customer | Draft (11 Dec 2026) |
| [handoff/aim-audit-2026-12/CONSOLIDATED_EXTERNAL.md](handoff/aim-audit-2026-12/CONSOLIDATED_EXTERNAL.md) | Audit package: one-file sanitized version for outside reviewers | Draft (11 Dec 2026) |
| [PURE_AI.md](PURE_AI.md) | Pure AI v1: a plain request in, a checked song spec out (manual bridge, three API adapters off by default, spend cap) | Current (v1, 2 Dec 2026) |
| [pure/ARTIST_QUESTIONS.md](pure/ARTIST_QUESTIONS.md) | Pure AI: the owner's artist decisions (voices, style, ZĀRIYÀ's place, the Sovereigns) | Answered (3 Dec 2026) |
| [pure/bridge-demo/teho-1935-blues-gospel.prompt.md](pure/bridge-demo/teho-1935-blues-gospel.prompt.md) | Pure AI manual-bridge prompt, T.E.H.O. B9 (generated by the CLI; no reply imported yet) | Demo (3 Dec 2026) |
| [pure/bridge-demo/stuttr-8th-street-dignity.prompt.md](pure/bridge-demo/stuttr-8th-street-dignity.prompt.md) | Pure AI manual-bridge prompt, Stuttr (generated by the CLI; no reply imported yet) | Demo (3 Dec 2026) |
| [pure/bridge-demo/edo-trio-lagos-1935.prompt.md](pure/bridge-demo/edo-trio-lagos-1935.prompt.md) | Pure AI manual-bridge prompt, EDO EDO BOY and the Trio (generated by the CLI; answered in the Claude chat and imported as canonical) | Demo (3 Dec 2026) |
| [MEDIA_WORKFLOW.md](MEDIA_WORKFLOW.md) | Kling cards, zips, credits, CHOIR8, helper videos | Current |
| [MEDIA_VAULT.md](MEDIA_VAULT.md) | Read-only index over the private Stuttr library | Reference |
| [ALBUM_DESK.md](ALBUM_DESK.md) | Stuttr Album Desk: a Suno album in one command, holds, paid-voice plans, Kling clips, drafts | Current |
| [album-desk/BASELINE.md](album-desk/BASELINE.md) | What existed before the Album Desk, the canon check and the command inventory (10 Nov 2026) | Archive |
| [LATE8_AUDIOBOOK.md](LATE8_AUDIOBOOK.md) | Publishing the audiobook to R2 and Late8 | Current |
| [late8/NARRATIVE_INTELLIGENCE.md](late8/NARRATIVE_INTELLIGENCE.md) | Text-first story workflow, rubric and series slate (proposed, P2) | Proposed |
| [late8/LAUGH8_RECURSIVE_COMEDY.md](late8/LAUGH8_RECURSIVE_COMEDY.md) | Laugh8 recursive comedy techniques, Volume 01, the Nostalgia series, the City That Roasts You comic universe, Gwood With Words, Dead Serious, the modular comedy genome and the CULTURE8 cross-cultural layer (proposed, P2) | Proposed |
| [../canon/laugh8/manifest.json](../canon/laugh8/manifest.json) | Laugh8 canon v1.2.0: ids, image hashes, rules, open decisions; the D.A.S.H. face rig is `lib/laugh8/rig.ts` | Current |

## Archive

Dated delivery notes from September and October 2026. They describe the
repo as it was then (for example `middleware.ts`, since renamed `proxy.ts`).

| Document | What it was |
|---|---|
| [archive/2026-09-29_admin-review-backend.md](archive/2026-09-29_admin-review-backend.md) | The old root README: first audit review backend |
| [archive/2026-09-29_calculators-v2.md](archive/2026-09-29_calculators-v2.md) | Diagnostic calculators v2 delivery |
| [archive/2026-09-29_infographics-page.md](archive/2026-09-29_infographics-page.md) | Infographics page delivery |
| [archive/2026-10_lvn-posters-round6.md](archive/2026-10_lvn-posters-round6.md) | L.E.T. poster round 6 install notes |
| [archive/2026-10-05_plate8-status.md](archive/2026-10-05_plate8-status.md) | Plate8 status, 5 Oct |
| [archive/2026-10-05_plate8-phase2-setup.md](archive/2026-10-05_plate8-phase2-setup.md) | Plate8 Supabase setup guide |
| [archive/2026-10-05_plate8-phase2c-monitoring.md](archive/2026-10-05_plate8-phase2c-monitoring.md) | Plate8 Phase 2C monitoring plan |
| [archive/2026-10-16_handoff-notes.md](archive/2026-10-16_handoff-notes.md) | Session handoff, 16 Oct (later handoffs are Claude Docs) |

Data outputs (`data/aim-b5r/phase1/out/`) are records, not documents, and are not listed here.
