# AIM Antipodal Reciprocity (AAR): proposed

**Status: PROPOSED research concept (AAR-0.1). Not canon.** Nothing here is in
`lib/canon/`, the register or the canon hash. Making it canon needs the owner's
approval and a `CANON_VERSION` bump. Every identifier below (AAR-0.1, AAR-001,
"Antipodal Node Explorer") is a proposal until then.

## The idea in one paragraph

For any coordinate the exact antipode is `(-latitude, wrap(longitude + 180))`.
When one node faces the Sun the other faces away, and the two exchange places
as Earth turns. There is no permanent above or below. AAR joins a place to its
exact antipode through geometry, then optionally to a separately chosen,
inhabited partner node for human collaboration.

## Doctrine (proposed)

Orientation, complementarity, continuity, interdependence, regeneration,
verification. The one that matters most for engineering is **verification**:
geography and the Sun's geometry are calculated; human activity is never
inferred from them. Daylight does not mean someone is working, and night does
not mean someone is resting. Energy, information and tasks are separate things:
digital work can be handed over, electricity does not move between antipodes.

## What is built

| Piece | Where | Notes |
|---|---|---|
| Antipode, distance, validity, wrap | `lib/geo/antipode.ts` | Pure functions; invalid input throws and is never repaired |
| Geometric solar elevation | `lib/geo/antipode.ts` | NOAA approximation, spherical Earth, no refraction, no terrain |
| Time kinds kept apart | `lib/geo/antipode.ts` | UTC input, local mean solar, local true solar. Civil clock time is **not** computed |
| Pair record `AAR-0.1` and validator | `lib/geo/antipode.ts` | Reports problems; `human_approval_required` must stay true |
| Tests | `tests/geoAntipode.test.ts` | Involution on a grid, distances, solstice values, exact opposite elevation at any instant |

## What is not built

The Antipodal Node Explorer screen, the two-node map, any civil-time or
daylight-saving conversion, an inhabited-partner registry, a land/ocean
classifier (so `site_status` defaults to `unclassified`), any use of real
building telemetry, and every workflow handoff. No route, migration, vendor or
paid service was added.

## Checked numbers (made by the tests, not by a model)

- DTLA anchor 34.04825 N, 118.25301 W maps to 34.04825 S, 61.74699 E (southern
  Indian Ocean). The anchor sits about 0.13 km from the commonly listed
  Pershing Square coordinates, which is fine for a concept.
- Surface distance between exact antipodes 20,015 km; through the Earth 12,742
  km (mean radius 6371.0088 km).
- At 18:00 local solar time DTLA reads -12.87 degrees on the December solstice
  and +12.87 on the June solstice; it reads 0 at both equinoxes. Any simulator
  must show which season it is displaying.
- For an exact antipode pair the elevations are exact opposites at the same
  instant, in every season.

## Review notes on the source paper

- The paper lists IR as "Reflect" only. Canon says reflect, integrate,
  regenerate, and IR is never a note, move or node. Use the canon wording.
- KA, RA, LA, TI and DO keep their registered Atlas meanings. A song or
  installation can narrate the exchange; that is artistic use, not a change to
  the Atlas.
- The Triadic reading (space, solar time, operational activity) is a proposed
  application, not a replacement for any existing Triadic schema.
- The ocean antipode has nobody on it. An inhabited partner must be a distinct,
  real place and is never presented as standing on the exact point.

## Next steps, in order (none started)

1. Owner decides whether to file AAR-001 as canon (version bump) or keep it
   proposed.
2. Explorer UI that renders this module's output only (GOV-01: visuals render
   state and never create it; mock values labelled).
3. Civil-time handling with a real time-zone database, with tests across
   daylight-saving changes.
4. One approved, human-to-human handoff trial before any scheduling automation.
