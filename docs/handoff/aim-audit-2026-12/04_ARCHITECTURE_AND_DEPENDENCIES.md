# 04 Architecture and dependencies

Sources: `docs/PROJECT_STATE.md` (machine-made), `docs/security/VENDORS.md`, `docs/audit/PROPOPS8_PRODUCTION_AUDIT_2026-10-10.md`. Not repeated here; this file only draws the boundaries.

## Stack (Verified)

Next.js 16.4.6, React 19.2.8, TypeScript 5, Node 22 on Netlify (`netlify.toml` builds `main`). Supabase (Postgres, private storage). Tally for intake and payment, Stripe behind Tally, Resend for email, Gumroad for kits. Some AI work runs only on the owner's computer (Anthropic photo screen, ElevenLabs, MediaPipe). Canon `lib/canon/` is plain TypeScript with a hash-locked test.

## Paid audit path (Verified in code; live behaviour Unknown)

```mermaid
flowchart LR
  A[Customer] --> B[Tally form + Stripe payment]
  B -->|signed webhook, HMAC checked first| C[/api/tally-webhook]
  C --> D[(Supabase: intakes, webhook claims)]
  C --> E[Expiring upload link]
  E --> F[(Private upload bucket)]
  F --> G[Owner review in /admin/review]
  G --> H[Deterministic audit engine v1.1.0]
  H --> I[Approved PDF in private report bucket]
  I --> J[Resend email to customer]
```

Boundaries: `/admin/*` and `/api/admin/*` require a signed admin cookie; every other API route is denied unless `tests/routeAuth.test.ts` lists it with a reason. AI writes nothing in the audit report (GOV-14).

## Rent Roll Review path

Manual and local: the owner runs `npm run rentroll -- <csv> --as-of <date>` on a tenant-name-free export saved in a git-ignored folder, checks each item, and emails the text. No web upload route exists for it. Retention is manual (SOP step 7).

## Canon and drift boundary (Verified)

Register to hash-locked test to `promotionDecision` (`lib/canon/rules.ts`) to replay harness (`lib/canon/replay.ts`) over fixtures. The harness is not wired into any live workflow. Registry JSON schemas exist only on an open pull request (#97) and are not on `main` at the commit this package describes.

## External dependencies and their gaps

| Dependency | Role | Gap |
|---|---|---|
| Supabase (audit project) | Data, storage | Free plan has no automatic backups and can pause (VENDORS gap 3); plan Unknown |
| Netlify | Hosting, secrets | Not named in privacy policy |
| Tally and Stripe | Intake, payment | The $199 payment path does not exist |
| Resend | Delivery | Domain and sender config UN |
| GitHub | Source | Repository is **public**; history holds one old Supabase secret key (finding C1) |
| n8n | Named in policy | Unused by this code |

## Technical duplication to examine (candidates, not conclusions)

- Two Supabase projects share one code path until `PLATE8_` variables are set.
- `docs/archive/` plus several one-off handoff notes overlap `PROJECT_STATE.md`.
- Product catalogue lives in `lib/products.ts`; the legal text in `lib/legal-content.ts` does not mention the $199 review.

## Not reviewed

Production database contents, live RLS policies (`sessions` table is not defined in the repo), Netlify settings, DNS, and the live site.
