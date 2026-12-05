# Rent Roll Integrity Review — delivery procedure

The $199 offer (ledger project P001). One property, one rent-roll export, one written list of what to double-check. The checks are deterministic (`lib/rentRoll/review.ts`, engine v1.0.0); AI writes nothing in the report.

**Sample:** `/sample-review` on propops8.com, built from the synthetic Sample Court file. Use that link in outreach.

## Before the first sale (once)

1. **Employment terms.** Confirm in writing that selling this service does not conflict with your current employment. Do not sell to operators you know through work. No employer data, property or residents, ever (canon GOV-16).
2. **Payment link.** Create a $199 payment link (Stripe payment link or a Tally form with the payment block, the same Stripe account as the audit). It does not exist yet. Until it does, do not take a request past step 2 below.
3. **Refund wording.** The site's refund page covers the audit; check it also covers this review before linking to it.

## Each review

1. **Request.** The owner emails (from the sample page or outreach). Reply with: price, what to send, the turnaround you can actually meet, and the payment link.
2. **Paid first.** Start only after the payment shows in Stripe. Record it in the ledger's Revenue tab with the Stripe receipt link (Verification = Verified).
3. **File in.** Ask for a CSV export with tenant names removed: unit, status, lease rent, rent charged, other charges, total charged, lease start, lease end, move-in. If a file arrives with names, SSNs or bank details, do not open it in any AI tool; ask for a clean export and delete the original.
4. **Run it locally.** Save the file under `reviews/<owner>/` (git-ignored), then:

   ```bash
   npm run rentroll -- reviews/<owner>/rent-roll.csv --as-of YYYY-MM-DD
   ```

   Use the rent roll's own "as of" date. If it says columns are missing, ask the owner for them or note which checks were skipped.
5. **Read every item.** Open the export beside `rent-roll.review.txt` and confirm each item against the file. Remove nothing you have not checked; add nothing the engine did not find.
6. **Deliver.** Email the report text (or a PDF of it) with one short paragraph: how many units, how many to double-check, and the single item worth looking at first. No savings estimate.
7. **Close out.** In the ledger: Revenue row (delivery minutes, fees), Evidence row (report sent, date). Delete the owner's file and the report from `reviews/` within 30 days, as the Privacy Policy says.
8. **Ask.** One week later, ask whether the list was useful and what they fixed. Record the answer in Evidence. Quote it publicly only with written permission.

## What the review never does

- Promise a dollar result or call a figure wrong before it is checked against the lease or ledger.
- Read or repeat tenant names.
- Change the owner's files or contact their residents.
