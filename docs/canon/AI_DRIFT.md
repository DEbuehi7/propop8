# AI drift and the deterministic boundary (canon 1.19.0)

Made canon by the owner on 11 Dec 2026 from the study "Why AI Drifts, and What
AlphaZero and Stockfish Can Teach AIM" (study id `ai-drift`, file key
`1bd6ab45`). Entries **GOV-32 to GOV-37**.

## What is locked

| Entry | Decision |
|---|---|
| GOV-32 | Intelligence may find better solutions but may not redefine the problem, the evidence or the rules. AI proposes; the registry, deterministic validation and authorized controllers decide. |
| GOV-33 | Seven kinds of drift are told apart (`DRIFT_TYPES`). Drift is detected and gated, never declared eliminated. Validated learning keeps the old prediction, new evidence, correction and reason. |
| GOV-34 | Five protections (`ANTI_DRIFT_PROTECTIONS`): canonical lock, state validation, action constraints, regression testing, continuous calibration. |
| GOV-35 | Promotion gate (`PROMOTION_STEPS`). A hard-constraint failure rejects a candidate whatever its average. Human review before Deploy. Versions recorded. |

## What is a spec, and what is research

- **GOV-36 (SPEC, not built):** AIM-DIB v0.1, a proposed name for five layers. The first build is the registry plus a regression gate in the existing repo, not a new app. 20 to 30 reviewed cases per mature workflow is a proposed starting target, not a guarantee.
- **GOV-37 (RESEARCH):** the chess-engine comparison and the hardware discussion. They are analogies and were not re-checked here.

## What is built

- The canon register and its hash lock already are the canonical registry for what they cover (GOV-20).
- `promotionDecision` in `lib/canon/rules.ts` is the deterministic decision rule of GOV-35: no cases, missing versions, any hard-constraint failure or any unjustified case difference rejects; a clean run still holds for human review. Tests: `tests/canon.test.ts`.
- `checkGatesExpansion` in `lib/canon/rules.ts` rejects any text that expands G.A.T.E.S. as anything but Genome, AIM, Triadic, EDO, System.

## First replay workflow: ledger intake (not a canon change)

- `lib/canon/replay.ts` replays a deterministic workflow over fixed cases and hands the result to `promotionDecision`. A mismatch on a hard case, or any broken invariant, vetoes; a mismatch elsewhere needs a person's written `justifiedChange`; cases nobody has reviewed can hold a run but never clear it.
- `lib/canon/ledgerIntakeWorkflow.ts` wraps the existing `validateLedgerText` (the engine is untouched). Invariants: no row lost, no invented amount, every dropped row has a reason, no rows accepted when a required column is missing.
- `tests/fixtures/replay/ledger_intake.json`: 24 synthetic cases (answer, refuse and flag kinds; 10 hard). Expected outputs were **captured from the current engine, not reviewed**: every case is `reviewed: false` until the owner checks it. Re-capture only for new cases: `npx tsx scripts/canon/captureLedgerReplay.ts`.
- Findings for the reviewer: a day-first date such as 13/05/2026 is kept as a row with an unreadable-date flag, not dropped; exact duplicates are counted, not removed.

## Registry records and schema (not a canon change)

The register stays in TypeScript and locked by hash. `schemas/canon/registry-record.schema.json` (draft-07) describes one entry as a plain record, and `schemas/canon/registry.json` is the generated, version-controlled list of all of them. `lib/canon/registryExport.ts` builds the records; its status, domain and impl lists are tied to the TypeScript types so a new value without a schema update does not compile. `lib/canon/jsonSchemaLite.ts` checks records with no new dependency and throws on any schema keyword it cannot check. `tests/registryExport.test.ts` fails when the JSON, the schema or the code disagree. After any canon change run `npx tsx scripts/canon/exportRegistry.ts`.

## Second replay workflow: audit report (not a canon change)

`lib/canon/auditReportWorkflow.ts` wraps `parseCsv` and `runEngine` (the engine is untouched). Invariants: the net ledger equals the accepted rows, claim types are valid, every claim has a real source, no accusing language, no row lost. `tests/fixtures/replay/audit_report.json` holds 22 synthetic ledgers with a fixed as-of date of 2026-08-01. As with ledger intake, expected outputs were **captured from the current engine, not reviewed**: every case is `reviewed: false` until the owner checks it, so a run can be held but never cleared for deploy. Re-capture only for new cases: `npx tsx scripts/canon/captureAuditReplay.ts`. Tests: `tests/replayAuditReport.test.ts`.

## What is not built

Fixtures for any other workflow (AIM-B5R screens, Dance8 decisions), drift alerts, outcome tracking,
any link from these rules into a live
workflow. Nothing was deployed, no migration or vendor was added.

## Unchanged

ROB-04 (robot safety: no cloud-dependent stop, independent local stop) and
GOV-14 (Claude is a lens, not a control loop). Early Tello flights stay
supervised with flight-control safety independent of any AI planner.
