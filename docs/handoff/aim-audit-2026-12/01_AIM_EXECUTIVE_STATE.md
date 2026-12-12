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
