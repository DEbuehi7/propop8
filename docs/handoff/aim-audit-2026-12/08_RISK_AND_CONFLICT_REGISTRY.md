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
