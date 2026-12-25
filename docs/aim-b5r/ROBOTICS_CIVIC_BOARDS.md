# AIM-B5R robotics and civic boards (received 25 Dec 2026)

Status: concept imagery, registered as AIMV-117 to 130 (`visual-archive/image_register.csv`),
all `CONCEPT` and `TAGGED`, none reviewed or approved. Documentation only: no code, tables,
hardware or engine change. Nothing here is evidence about a parcel, building, permit, cost or
performance (B5R-52 rule for concept renders).

## What the boards propose

1. **A robot family of three:** **Mover** (a low wheeled base that slides under passive
   furniture and cargo bins), **Aero** (an exterior inspection drone with swappable RGB,
   thermal and mapping pods) and **OVO** (an egg-bodied wheeled service robot with detachable
   arms and three battery cartridges).
2. **Robot-ready buildings and spaces:** the Democratic Garden (DTLA civic commons, 117), Flex
   Courtyard (122), Mobility Fabric (a service route through an SRO loft building, 121), Urban
   Mining (keep, repair, reuse of interior components, 119) and a rooftop Aero dock (120).
3. **Eon Lab G.A.T.E.S.** (Twentynine Palms, 118): a fenced research compound with four lab cells,
   charging bay, protected living area and an evidence strip whose metric fields are left blank.
4. **Civic concept studies:** Sky-Slot, two towers joined by public commons over a sunken,
   daylit street (125, 128, 130), and Roseline, a reversible grandstand along Colorado Boulevard,
   Pasadena (126, 127, 129).

The furniture logic matches B5R-60 (Seat, Surface, Volume; a shared mover; perimeter docking and
nesting first), and the passive-first tiers (no-tech, low-tech, high-tech) match B5R-52.

## Canon check

| Item | Canon | Finding |
|---|---|---|
| Mover, Aero, OVO | ROB-02, ROB-03, ROB-10 | Were not agreed IDs; the owner made them new agreed IDs on 25 Dec 2026 (ROB-10): EDO-MV, EDO-AE and EDO-OV, each with its own safety case. |
| Elevator handoff (121) | ROB-04 | Needs approved elevator actuation. |
| Charging bays, battery swaps (118, 122, 123) | ROB-04 | No unsupervised lithium charging. |
| Module moves (122, 117) | ROB-04 | Shown unoccupied, which is right; keep an occupancy check and a local, independent stop. |
| Aero facade thermal survey (120) | ROB-04, GOV-29 | No capture of residents or into occupied units; Part 107 operations and local permissions apply. |
| Ambient footfall sensing (117) | GOV-29 | Counts of use only, with a written data policy; never people-level tracking. |
| Indoor and exterior drones | ROB-08 | Separate vehicles; Aero is exterior only. |
| Urban Mining removal (119) | ROB-08 | Lead and asbestos survey by lab sampling before anything is removed; the human approval step drawn on the board stays. |
| Eon Lab drone pad and test zone (118) | LET-03 | Rover and drone testing does not fit the 0.26-acre site and needs a larger one; the lab program must fit the LET-03 envelope (40% coverage, about 4,500 sq ft footprint). |
| Eon Lab metrics (118) | MOB-08, GOV-01 | Left blank, which is correct; no invented figures. |
| Sky-Slot passenger air vehicle (125) | MOB-05 | No approval for human flight is implied; ground logistics and inspection first. |
| "EDO" screens (117, 118, 120, 122) | GOV-21, TRI-14 | The lattice drawn is a generic star pattern. If labelled Edo, it must come from attributed Edo/Benin sources; AIM and EDO stay unexpanded. |
| Hardware | ROB-06 | Bench-only until a property passes G0, and EDO-M0 bench work needs owner approval (H14). Customer-phase rule: no new builds before the first paying customer. |
| Real places and institutions | GOV-16 | Roseline boards show Pasadena City College's name, building and a logo-like panel; written permission is needed before any public use. Mobility Fabric's building must stay generic. |

## Fixes before any presentation

- 128: the sign reads "Cartive Commons"; it should be "Creative".
- 126, 127, 129: remove or clear the Pasadena City College name and marks; check "Roseline"
  against Rose Parade marks.
- 118: move drone testing off the Eon Lab drawing or label it "off-site".
- 117, 120, 122: either source the screen pattern (GOV-21) or drop the "EDO" label.

## Owner decisions (25 Dec 2026)

- **New robot IDs** ("New id"): canon ROB-10, version 1.21.0. EDO-MV (Mover), EDO-AE (Aero)
  and EDO-OV (OVO) are new agreed IDs, not aliases. Each needs its own safety case (ROB-01)
  and stays under ROB-04, ROB-06 and ROB-08; Aero is exterior only.
- **Sky-Slot and Roseline join AIM-B5R research** ("join"), at R0 in the DES and BLD lanes
  (`RESEARCH.md`).

Still open: the permission route for any public use of the Roseline boards.

# Second batch: digital twin, swarm logistics, EDO Droid (received 25 Dec 2026)

## What arrived

- **Four twin plates** (AIMV-131 to 134): building intelligence LOD 2 to 3, the democratic space
  twin, the Eon Lab twin and DTLA district intelligence LOD 0 to 1.
- **A ChatGPT proposal**, "AIM-B5R Spatial Intelligence & Digital Twin": one versioned spatial asset
  graph shared by every project; twelve selectable layers (identity, climate and solar,
  accessibility, building systems, materials, property economics, Ocular perception, robot
  mobility, temporal states, safety, democratic spaces, G.A.T.E.S. decisions); a colour key (cyan
  identity, green accessible route, amber energy, violet dashed simulation, red-orange confirmed
  hazard, grey unverified) that never relies on colour alone; the "twelve eyes" Ocular engines
  (memory, perception, reasoning, resilience); and a six-step sequence from a viewer to robots
  last. It names a 3,000-word handoff file that was not received.
- **"AIM Swarm Logistics Strategy 042026"** (2-page PDF): ground robots, sidewalk and
  stair-capable robots, a drone fleet, swarm coordination, triple batteries, solar and mobile
  charging, a software stack (HAS OS, AIMaps, AIMesh, AIMode), multifamily rollout (inspections,
  delivery, maintenance, security, vacancy verification) and four phases up to city scale.
- **"EDO Droid Visual Concept 2"** (1-page PDF): unit EDO-001, an ovoid limb, wheel, climb, drone
  and aqua robot for a Twentynine Palms pilot, with a specification and a mock status panel.

The owner's portfolio foldout that came with them stays with the owner.

## Fit with what exists

The twin proposal matches canon in its safeguards: data states kept apart (observed, inferred,
proposed, simulated, unknown, verified), no-tech and low-tech first (B5R-52), simulation before
hardware (ROB-06), commands disabled until authorized (ROB-04), privacy masking (GOV-29) and
offline fallback (ROB-04, MOB-04). The plates show it: "occupied: unknown, action HOLD" and
"authorization pending, command disabled".

It is not authorized to build. The development triage keeps digital twins and the EDO Droid in
the P2 vault until a validated use case and budget exist, and OI-12 and TWELVE EYES until a named
customer use or owner authorization with budget (`docs/handoff/aim-audit-2026-12/06_DEVELOPMENT_TRIAGE.md`,
`10_FUTURE_UPGRADE_VAULT.md`). The customer-phase rule (no new builds before the first paying
customer) applies.

## Canon check, second batch

| Item | Canon | Finding |
|---|---|---|
| Twin colour key | GOV-01, GOV-17 | Compatible: simulated and unverified states are visually distinct. On 131 a simulated issue uses the "actual hazard" style; give simulated hazards their own symbol. |
| "Surveyed" labels (134) | GOV-01 | Contradict the footer ("indicative only, not a verified survey"); relabel "modelled". |
| Unit tags MVR-01, OVO-01, AERO-01 (133) | ROB-10 | Fiction tags; agreed IDs are EDO-MV, EDO-OV and EDO-AE. |
| Eon Lab drone pad (133) | LET-03 | Still conflicts: drone and rover testing needs a larger site. |
| Swarm "security" and "vacancy verification" | GOV-29, ROB-04 | Robots verify building and unit conditions, never people; no resident recording; vacancy checks only with consent and authorization. |
| Swarm "continuous learning loops" | ROB-04 | No fleet-wide learned behaviour without approval. |
| Sidewalk robots, city-scale phase | MOB-05, ROB-06 | Public sidewalks need city permits; ground logistics on private, authorized routes first; hardware bench-only until a property passes G0. |
| HAS OS, AIMesh, AIMode | none | New names, not in canon; AIMaps and AIModular already appear in the audit inventory. |
| EDO Droid mock panel ("Supabase sync connected", "HAS DSA feed live", "primary cell 78%", "2 pushed to fleet") | GOV-01, GOV-17, ROB-04 | Reads as live telemetry from a robot that does not exist; label it mock or remove it. "Pushed to fleet" breaks ROB-04. |
| EDO Droid specification (IP68, 43 degrees of freedom, 18 to 22 kg carrying 40 kg, 0.6 to 2.0 m height, limb, wheel, climb, drone and aqua modes) | MOB-02, MOB-03 | Unvalidated targets that pull against each other; image plausibility is not engineering proof. |
| EDO Droid lineage | ROB-02, ROB-10 | EDO-001 is a unit name, not an agreed ID. Its ovoid body and dorsal drone bay overlap EDO-OV (OVO) and EDO-AE (Aero); owner decides whether EDO Droid is EDO-OV's long-range form or a research class. |
| "SBI Capital" on the EDO Droid sheet | GOV-38, GOV-41 | The entity is Smiling Bubbles Inc.; "SBI Capital" is also a name used by other financial firms. Use the registered name. |

## Proposed next step (not authorized)

If the owner activates it with a budget: a simulation-only twin viewer for DTLA Test Cell 01 and
the Democratic Garden, using one shared asset graph, synthetic data, the twelve layers and the six
data states, with no hardware, paid services or robot commands. The handoff file it names is
needed first.

## Open items for the owner

1. Activate the twin viewer now (owner authorization with budget), or keep it in the P2 vault until
   the first paying customer.
2. EDO Droid: the long-range form of EDO-OV, or a separate research class.
3. Permission route for any public use of the Roseline boards.
