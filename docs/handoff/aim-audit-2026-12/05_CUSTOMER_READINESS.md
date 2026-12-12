# 05 Customer readiness

Customer lifecycle: Discovery, Qualification, Purchase, Onboarding, Processing, Verification, Delivery, Feedback, Retention. Status words: **Ready**, **Manual**, **Blocked**, **Unknown**.

## Offer 1: Rent Roll Integrity Review ($199, proposed, not yet sellable)

| Stage | Status | Evidence |
|---|---|---|
| Target customer | Small property owners or operators with one property (Supplied) | SOP |
| Problem and deliverable | One rent-roll export in, one written list of items to double-check out. No savings estimate | SOP, engine v1.0.0 |
| Discovery | `/sample-review` (synthetic Sample Court file) | `app/sample-review` |
| Purchase | **Blocked**: no payment link | SOP "Before the first sale" 2 |
| Onboarding and intake | Manual: email, then CSV with tenant names removed | SOP steps 1 to 3 |
| Processing | Local deterministic run, human checks every item | SOP 4, 5 |
| Verification | Owner confirms each item against the file; nothing added that the engine did not find | SOP 5 |
| Delivery | Email text or PDF | SOP 6 |
| Feedback and retention | One-week follow-up; quote only with written permission | SOP 8 |
| Data protection | Local only; delete within 30 days | SOP 7 (manual) |

## Offer 2: Operations Audit ($497)

Built path Tally, upload, review, report (file 04). Public legal pages cover privacy, terms and refunds. Live purchase and delivery were **not tested here (Unknown)**. The audit's own repo review (10 Oct 2026) found the paid path well guarded.

## Blockers to the first $199 sale (Verified)

| # | Blocker | Who | Acceptance test |
|---|---|---|---|
| B1 | Payment link does not exist | Owner | A test payment shows in Stripe and the ledger Revenue tab |
| B2 | No written confirmation that selling this does not conflict with current employment (GOV-16) | Owner | Written note filed privately |
| B3 | `lib/legal-content.ts` has no mention of the Rent Roll Review (privacy and refund wording) | Owner, with counsel | Policy text covers it; linked from the offer |
| B4 | Upload deletion at 30 days is promised but not enforced (R1) | Owner | `scripts/security/purgeUploads.ts` dry run, `--delete`, schedule; record in the run log |
| B5 | Old Supabase secret key in public history (C1) not confirmed revoked; repo public (R3) | Owner | Key revoked in the dashboard; decision on visibility recorded |
| B6 | Restore test never run | Owner | Row added to `docs/security/RESTORE_TEST.md` |
| B7 | Migration 011, 20+ character admin password, rotated session secret | Owner | Confirmed done |

B3 matters even though the rent-roll files are handled locally, because the site's promises must match practice.

## Friction and risk of misleading claims to check

The legal text promises 30-day deletion that nothing enforces. The sample page uses synthetic data and should say so (it does, per the SOP). Any "savings" language is excluded by the SOP; keep it that way.

## Manual versus automated

The review is a **manually assisted service** with a deterministic engine, which is acceptable for a first sale. Do not build intake automation before a paying customer asks for it.
