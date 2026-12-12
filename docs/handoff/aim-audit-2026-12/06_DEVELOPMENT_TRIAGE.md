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
