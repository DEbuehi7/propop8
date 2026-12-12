# AIM-B5R Structural Genome and Adaptive Furniture (research; doctrine is canon)

Status: **P2 Preserve, Future Upgrade Vault.** Made canon by the owner on 11 Dec 2026 (1.20.0): the structural and furniture **doctrine** is locked (B5R-59); parameters are research (B5R-60); naming conflicts are open (B5R-61). Not built, no implementation authorization. **This is not engineering.** No finite-element analysis, member sizing, site, or safety system was designed; folded-paper models show intent, not capacity. Any real structure needs a licensed engineer.

## Doctrine (proposed)

Three systems: a permanent **primary structure** (columns, beams, floors, foundations, lateral system), replaceable **secondary architecture** (facades, partitions, service spine, screen mounts) and reconfigurable **interior** (furniture, surfaces, layouts). Keep continuous gravity and lateral load paths regardless of layout. Use established engineered connections; do not invent a connector to be proprietary. Aligned stacking is the reference; every deviation (offset, cantilever, open ground floor, courtyard) is judged against it. Primary structure stays boring; furniture stays timeless; software stays light.

## Reference module M01 (assumptions, not measurements)

12 x 24 ft bay, 10 ft nominal floor-to-floor, dead load 50 psf (an assumed allowance, not a takeoff), live load 40 psf, 1 to 3 stories, gravity only.

| Quantity | Recomputed here |
|---|---|
| Floor area | 288 sq ft |
| Service load | 25,920 lb |
| Factored 1.2D + 1.6L | 35,712 lb per bay; 107.14 kip for three levels; 26.78 kip per corner if equal |
| Beam, 12 ft span, 2 ft tributary | 180 plf service; 248 plf factored; M = 4.464 kip-ft; V = 1.488 kip; L/360 = 0.40 in |
| Doubling an identical span at constant load | deflection x 16 |

These are demands only. They establish no column capacity, story limit, foundation or safety factor. Seismic, wind, soil and code requirements (California code, ASCE 7) were cited by the source and **not re-checked here**.

## Adaptive furniture (proposed)

Primitives: Seat, Surface, Volume. Prefer perimeter docking and nesting, with furniture that stays useful while stored (wall storage of six 30 x 30 in modules uses 37.5 sq ft, 11.7% of a 320 sq ft room). Generations: manual, then a shared mover or constrained dock, then independent powered modules only if economics and safety justify. Overhead lifting and retractable structural floors are deferred. Control is a deterministic state machine (idle, request, validate, move, verify, complete, with fault/stop reachable from every moving state and no automatic restart after a safety fault). AI may suggest layouts; it never drives motors, and cameras are never the only collision protection (aligns with GOV-14 and ROB-04). Heavy moving furniture raises crush, tip and entrapment hazards; motorized furniture standards (for example UL 962) need a test laboratory.

## Economics illustration

12 apartments, $100 monthly premium, $3,000 each, $200 yearly upkeep, 95% occupancy: $11,280 yearly cash flow, 3.19-year simple payback (recomputed). The premium is unvalidated and may be impermissible under subsidy or rent rules.

## Validation gates (proposed; naming conflict)

The study lists engineering gates G0 to G8. **G0 to G6 already mean other things** (AIM-B5R Phase 1 identity gates, `docs/aim-dataset/CONTRACT.md`), and its engines S01 to S08 reuse the surface-family codes in `PROGRAMMABLE_HABITAT.md`. See CN-11 and CN-12 in the handoff package. If activated, rename these (for example SG-0 to SG-8 and SE-01 to SE-08) before use.

## Analysis tools

Reuse proven tools (Blender, FreeCAD, Python, OpenSees, professional software). Do not build a solver. Keep versioned inputs, calculation provenance, test evidence and professional approvals.

## Activation conditions

A funded project with a qualified engineer, or a validated customer need. Budget phases in the study ($0 digital, $20 to $75 paper models, up to $3,000 refined furniture) are planning allowances, not quotes.
