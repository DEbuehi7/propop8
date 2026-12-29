# AIM Scene Compiler v2.0 and deliverable protocol (proposed, 29 Dec 2026)

Status: **proposal, not canon** (label mapping and the Maguire Gardens study decided by the owner, 29 Dec 2026). Recorded from the owner's ChatGPT handoff of
29 Dec 2026: the Scene Compiler v2.0 master prompt ("Resilient Urban
Intelligence Engine") and the deliverable protocol that replaces its sections 20
and 24. It is a prompt for image and document work on real sites. Nothing here
changes the canon register; where it conflicts, canon wins (table below).

## What it adds

- **Design sequence:** Place, Evidence, Hazards, Constraints, Equilibrium,
  Design Rules, Geometry, Digital Twin, Visualization, Stress Test, Validation,
  Construction, Operations, Recovery. Place precedes form.
- **Evidence classes** on every component: OBSERVED, INFERRED, UNKNOWN,
  PROPOSED, VERIFIED. A photograph never establishes hidden structure,
  dimensions or underground services.
- **Worst-case envelope:** code events, plausible compound failures and
  exploratory scenarios kept apart; never "disaster-proof".
- **Operating states** for every critical subsystem: Normal, Degraded,
  Emergency, Recovery, with a manual fallback.
- **No-tech, low-tech, high-tech:** the lowest complexity that meets the need.
- **Twelve digital-twin layers** (L01 Geography to L12 Economics and
  governance), each holding past, present and future states.
- **Truth ledger:** claim, source, date, confidence, assumptions,
  contradictions, outstanding verification, responsible discipline.
- **Validation gate:** fifteen questions before delivery; no image is a permit,
  certification or safety finding.

## Deliverable modes

| Mode | Contents | Images |
|---|---|---|
| D1 | One rendered image and a short explanation | 1 |
| D2 | Triptych: main rendering, a second view or section, one analytical diagram | 2 + 1 diagram |
| D3 | Concept package: site plan, plans, elevations, sections, renderings, axonometric, environmental and material studies, brief report | 4–8 |
| D4 | Full AIM-B5R documentation, disciplines A (project) to J (validation) | 8–12 |
| D5 | D4 plus structured data: asset registry, layer schemas, schedules, robot permissions, acceptance criteria | Custom |

Deliver exactly what was asked; with no stated size, the smallest mode that
answers the design question. Each approved output is the reference for the next
(D1 to D5).

## Canon checks

| Prompt says | Canon | Use |
|---|---|---|
| G.A.T.E.S. "T: Triadic Genome" | TRI-13: Genome, AIM, Triadic, EDO, System; one expansion only | Write **T: Triadic** |
| MOVER, AERO, OVO | ROB-10: EDO-MV, EDO-AE, EDO-OV | Same robots; use the canon IDs in data |
| AERO "controlled deliveries" and logistics | EDO-AE is an exterior inspection drone, exterior only | Inspection and sensing only; no deliveries |
| MOVER carries delivery containers | EDO-MV moves only unoccupied modules on authorized routes | Unoccupied modules and cargo bins only |
| OCULAR sensing | GOV-27 sensors first; GOV-29 no sensing of people | Environment and assets only; no biometrics or tracking |
| Maturity M0–M6, scale S0–S7 | Research stages R0–R4 and the EDO scales S0–S4 already exist; EDO-M0 is a robot ID | **Mapped onto canon** (owner, 29 Dec 2026): tables below |
| Historic buildings | B5R-37 historic review; B5R-39 historic façades never get screens | Preserve; reversible additions only |

## Label mapping (decided 29 Dec 2026)

The prompt's own labels are not used as stages or scales in AIM files; its finer
evidence states (M2, M4, M5 and so on) may be kept as metadata beside the canon
stage. Maturity maps onto the
research stages, and scale onto the canon EDO scales (vocab `EDO_SCALES`).

| Prompt maturity | Canon stage |
|---|---|
| M0 Concept | R0 Idea |
| M1 Supported, M2 Site-screened | R1 Sourced |
| M3 Engineered | R2 Tested (plus licensed professional review) |
| M4 Permitted, M5 Commissioned, M6 Measured | R3 Piloted |
| (none) | R4 Adopted: not used for this study until the owner defines its purpose and advancement criteria |

| Prompt scale | Canon EDO scale |
|---|---|
| S0 Component | S1 Component |
| S1 Unit | S2 Room |
| S2 Building, S3 Site | S3 Building (facade, circulation, courtyard) |
| S4 Campus or block, S5 District | S4 Urban (parcel, block, district) |
| S6 City, S7 Region | Outside the EDO scales: write "city" or "region" in words |

## First use: Maguire Gardens (R0 study)

A D2 triptych of the LA Central Library's Maguire Gardens as an intelligent
civic garden: free seating in EDO courtyard rings, the existing trees and water
axis kept, low solar canopies pending a shade study, a street-edge bioswale and
cistern, OCULAR environment sensors with no cameras, a clean-air refuge inside
the library, MOVER on a service lane, and AERO as a concept needing FAA
authorization. It lives as a private design canvas, not in this repo. It is
schematic, drawn without a survey, and every placement is PROPOSED or UNKNOWN
until a measured base plan, root survey, utility locate and shade study exist.
It joined the research segment at R0 (owner, 29 Dec 2026); see `RESEARCH.md`.

Source photographs of the courtyard show identifiable members of the public.
Renders made from them must replace real people with generic figures before
any outside use (GOV-29 spirit: no reading or showing of people).

## Canon preamble for every rendering prompt

Generative suggestions never override repository canon. Every Scene Compiler
prompt starts with these rules, and a render that breaks one is rejected:

- Preserve historic façades, rooflines and significant elements (B5R-37, B5R-39); no planting or additions on historic façades.
- Protect mature trees and their root zones; keep planter geometry unless a change is reversible and named.
- Keep accessible and emergency circulation clear; robots never block it.
- MOVER (EDO-MV) only on designated service routes, never in pedestrian space; AERO (EDO-AE) only for authorized exterior inspection, never over people.
- No sensing or showing of identifiable people (GOV-27, GOV-29): synthetic, non-identifiable occupants in every render.
- QR-type textures are conceptual unless generated, linked to an asset record and tested.
- G.A.T.E.S. keeps its one expansion (TRI-13); stages and scales use the canon labels above.
- Orientation comes from a georeferenced base map, never from a photo or phone screenshot.

## Maguire Gardens R0 charter (approved by the owner, 29 Dec 2026)

| Field | Proposal |
|---|---|
| Question | Can reversible, climate-responsive interventions improve public health, accessibility, democratic gathering space, environmental performance and resilience while preserving Maguire Gardens and the historic Central Library? |
| Cap | Four hours, $0 spend; no procurement, construction or deployment authority |
| Deliverable | D2: corrected primary rendering, sectional perspective, integrated diagram |
| Study constraints | The canon preamble above, plus no skybridge in this study (any skybridge idea goes to Sky-Slot) |
| Success | Clear design logic, historic character kept, accessible circulation, credible environmental benefit |
| Kill | Unresolvable heritage, accessibility, structural, tree or maintenance conflict |
| Advancement | R1 only after evidence-based site screening and owner approval |

**Reference asset (approved by the owner, 29 Dec 2026):** the corrected
landscape-first rendering of 29 Dec 2026 is the study's R0 reference, held in the private design canvas, not
in this repo. It still needs a likeness and geometry review before any outside
use.

## Open items for the owner

1. Approve the Scene Compiler and deliverable modes as working prompts.
2. Advance Maguire Gardens to R1 only after evidence-based site screening (measured base plan, georeferenced orientation, root survey, utility locate, shade study).
