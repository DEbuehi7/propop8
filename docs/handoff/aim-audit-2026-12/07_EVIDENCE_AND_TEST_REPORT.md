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
