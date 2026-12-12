# 00 READ ME FIRST: AIM Independent Intelligence Audit package

Handoff version **1.1.0-draft**, prepared 11 Dec 2026 and updated the same day from `main` at commit `d08acfb`. Draft for Daniel's review. Nothing here has been sent to any outside service.

## What this is

One neutral evidence base (files 01 to 11) and three reviewer prompts (12 to 14), so Gemini, ChatGPT and Microsoft Copilot can judge the same system independently. File 15 is the template for reconciling their answers. File 16 is the shortest path to a first paying customer. `HANDOFF_MANIFEST.json` indexes it all, and `CONSOLIDATED_EXTERNAL.md` is the one-file version to paste into a reviewer.

## Rules for every reader

1. **Read only.** Nothing in this package authorizes a code change, a canon change, a deploy, a purchase or a message to a customer.
2. **Evidence first.** Every claim is tagged **Verified** (read in the repo or run here), **Supplied** (stated by the owner, not checked), **Inferred**, or **Unknown**. Treat Unknown as unknown. Do not fill gaps.
3. **No agreement-as-proof.** If three reviewers agree on something the evidence does not show, it is still unverified.
4. **Do not expand scope.** Propose a new feature only after explaining why an existing capability cannot do the job.
5. **Daniel decides.** Reviewers recommend; the owner approves.

## What the reviewers cannot see

- They have no repository access unless Daniel grants it. Do not assume tests can be run.
- Live systems (Netlify, Supabase, Stripe, Tally, Gumroad, Resend) were **not** inspected. Payment, deploy and customer state are Unknown.
- Costs, subscriptions and revenue are not in the repo (file 09).
- The test count means the code does what its tests say. It does not mean a customer can buy and receive the service.

## Tiers

- **Tier A (this folder):** sanitized, minimum disclosure, safe to paste into an outside AI. The repository itself is public, so everything committed here must stay Tier A.
- **Tier B (not written):** private evidence such as account screens, cost statements, customer files and the unredacted history. Keep it off the repo. Nothing in Tier B was created.

## Not included, by design

Secrets and variable values, personal identifiers, tenant or resident data, employer or brokerage records and imagery (canon GOV-15, GOV-16), customer files, and third-party creative assets. Environment variables appear by name only.

## Reading order

`01` state, `02` canon, `03` inventory, `05` customer readiness, `06` triage, `08` risks, then the rest. Reviewers start from their own prompt (12, 13 or 14).
