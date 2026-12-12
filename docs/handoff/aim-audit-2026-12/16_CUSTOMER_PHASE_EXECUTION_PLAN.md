# 16 Customer phase execution plan

Minimum path to a first paying customer. **Three priorities only.** Each is owner-side; none needs new code.

## Priority 1: Make the $199 offer legitimately sellable (this week)

1. Confirm in writing that selling this service does not conflict with current employment (GOV-16), and do not sell to anyone known through work.
2. Create the $199 payment link (same Stripe account as the audit).
3. Check the refund and privacy wording covers the review (`lib/legal-content.ts` does not mention it); get counsel to confirm.

**Done when:** a test payment appears in Stripe and the ledger, and the legal pages match the offer.

## Priority 2: Close the security and privacy gate (about 45 minutes, per `docs/security/README.md`)

1. Confirm the old Supabase key (finding C1) is revoked; decide whether to make the repository private.
2. Run the upload purge dry run, then `--delete`, then schedule it (R1).
3. Run the restore test once and record it. Run migration 011, set a 20+ character admin password, rotate the session secret.

**Done when:** every row of the Phase 0D checklist says Done.

## Priority 3: Deliver one review end to end

1. Use the SOP (`docs/audit/RENT_ROLL_REVIEW_SOP.md`) with the first request from a stranger or a friendly owner who knows the terms.
2. Record delivery minutes, fees and the owner's one-week feedback in the ledger.
3. Review the 17 hard fixture cases while waiting, so the drift gate can eventually clear a change.

**Done when:** one paid, delivered, recorded review exists.

## Freeze boundary

From the start of Priority 1, only customer-delivery blockers, critical correctness, security, privacy and compliance fixes, and measured efficiency gains are active. Everything else is in files 10 and 11.

## 30-day view (decision brief)

1. Built: two engines, security guards, canon, replay harness. 2. Ready: code, not the offer. 3. Blocking: payment link, legal text, employment terms, retention, restore test, key. 4. Perfect: the $199 offer and the security gate. 5. Preserve: file 10. 6. Archive: file 11. 7. Stop: new subscriptions without a paying customer. 8. Stop: new products and unbuilt hardware. 9. Most valuable action: priority 1. 10. The three priorities above.
