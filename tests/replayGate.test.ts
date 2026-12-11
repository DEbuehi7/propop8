/**
 * Replay harness (GOV-35) and the first workflow fixtures (GOV-36): ledger
 * intake for the paid audit. Inputs are synthetic (GOV-17). The expected
 * outputs were captured from the current engine and are NOT yet reviewed by a
 * person, so the baseline can be held but never cleared for deploy.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { replay, type ReplayCase, type Workflow } from "../lib/canon/replay";
import { LEDGER_INTAKE, summarizeLedger, type LedgerIntakeSummary } from "../lib/canon/ledgerIntakeWorkflow";

const fixture = JSON.parse(readFileSync(join(__dirname, "fixtures", "replay", "ledger_intake.json"), "utf8")) as { workflow: string; cases: ReplayCase[] };
const cases = fixture.cases;
const versions = { model: "none (deterministic)", prompt: "none", dataset: "ledger_intake.json", config: "engine 1.1.0", commit: "test" };
const reviewedAll = cases.map((c) => ({ ...c, reviewed: true }));
const caseById = (id: string) => cases.find((c) => c.id === id)!;

test("fixtures: 20 to 30 cases, unique ids, refuse/flag cases included, nothing marked reviewed by mistake", () => {
  assert.equal(fixture.workflow, "ledger-intake");
  assert.ok(cases.length >= 20 && cases.length <= 30, `${cases.length} cases`);
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  assert.ok(cases.some((c) => c.kind === "refuse") && cases.some((c) => c.kind === "flag") && cases.some((c) => c.hard));
  for (const c of cases) assert.equal(typeof c.reviewed, "boolean", c.id);
});

test("baseline: the approved engine replays clean on every case and breaks no invariant", () => {
  const r = replay(LEDGER_INTAKE, reviewedAll, versions, true);
  assert.deepEqual(r.mismatches, []);
  assert.deepEqual(r.invariantViolations, []);
  assert.equal(r.run.casesPassed, r.run.casesRun);
  assert.equal(r.decision.verdict, "ready_to_deploy");
});

test("unreviewed cases hold a clean run: capture is not approval", () => {
  const none = cases.map((c) => ({ ...c, reviewed: false }));
  const r = replay(LEDGER_INTAKE, none, versions, true);
  assert.equal(r.decision.verdict, "hold_for_human_review");
  assert.equal(r.unreviewed.length, cases.length);
  assert.ok(r.decision.reasons.some((x) => x.includes("not yet reviewed")));
  assert.equal(replay(LEDGER_INTAKE, reviewedAll, versions, false).decision.verdict, "hold_for_human_review");
});

test("regression: silently losing rows breaks an invariant and rejects the candidate", () => {
  const lossy: Workflow = { ...LEDGER_INTAKE, run: (i) => ({ ...summarizeLedger(String(i)), dropped: 0 }) };
  const r = replay(lossy, reviewedAll, versions, true);
  assert.equal(r.decision.verdict, "reject");
  assert.ok(r.invariantViolations.some((v) => v.includes("rows were lost")));
});

test("regression: turning a blank amount into zero fails a hard case even though every other case improves or holds", () => {
  const blank = caseById("blank-amount");
  const zeroing: Workflow = {
    ...LEDGER_INTAKE,
    run: (i) => {
      const o = summarizeLedger(String(i));
      if (i !== blank.input) return o;
      return { ...o, accepted: o.accepted + 1, dropped: o.dropped - 1, droppedRowsWithIssue: o.droppedRowsWithIssue - 1, acceptedAmounts: [0, ...o.acceptedAmounts] };
    },
  };
  const r = replay(zeroing, reviewedAll, versions, true);
  assert.equal(r.run.casesPassed, r.run.casesRun - 1, "only the blank-amount case differs");
  assert.equal(r.decision.verdict, "reject", "one hard failure vetoes a near-perfect average");
  assert.ok(r.run.hardConstraintFailures.some((f) => f.includes("blank-amount")));
});

test("a change on an ordinary case needs a person's written reason to be accepted", () => {
  const target = caseById("header-only");
  assert.equal(target.hard, false);
  const changed: Workflow = { ...LEDGER_INTAKE, run: (i) => (i === target.input ? { ...(summarizeLedger(String(i))), total: 99 } : summarizeLedger(String(i))) };
  assert.equal(replay(changed, reviewedAll, versions, true).decision.verdict, "reject");
  const blankReason = reviewedAll.map((c) => (c.id === target.id ? { ...c, justifiedChange: "   " } : c));
  assert.equal(replay(changed, blankReason, versions, true).decision.verdict, "reject", "whitespace is not a reason");
  const justified = reviewedAll.map((c) => (c.id === target.id ? { ...c, justifiedChange: "Owner approved a new total field" } : c));
  assert.equal(replay(changed, justified, versions, true).decision.verdict, "reject", "invariants still apply: total no longer matches accepted + dropped");
});

test("a justified change on a hard case is accepted only when invariants still hold", () => {
  const hard = caseById("unreadable-amount");
  const changed: Workflow = { ...LEDGER_INTAKE, run: (i) => (i === hard.input ? { ...summarizeLedger(String(i)), earliest: 1 } : summarizeLedger(String(i))) };
  const justified = reviewedAll.map((c) => (c.id === hard.id ? { ...c, justifiedChange: "Owner approved a new earliest-date rule" } : c));
  assert.equal(replay(changed, justified, versions, true).decision.verdict, "ready_to_deploy");
  assert.equal(replay(changed, reviewedAll, versions, true).decision.verdict, "reject");
});

test("missing version records or an empty case list reject (nothing is repaired)", () => {
  assert.equal(replay(LEDGER_INTAKE, reviewedAll, { ...versions, commit: "" }, true).decision.verdict, "reject");
  assert.equal(replay(LEDGER_INTAKE, [], versions, true).decision.verdict, "reject");
});

test("invariants: each named rule fires on a hand-made bad summary", () => {
  const good = summarizeLedger("date,vendor,category,amount\n2026-01-05,Acme,Repairs,100\n");
  assert.deepEqual(LEDGER_INTAKE.invariants("", good), []);
  const bad = (o: Partial<LedgerIntakeSummary>) => LEDGER_INTAKE.invariants("", { ...good, ...o });
  assert.ok(bad({ accepted: 5 }).some((m) => m.includes("rows were lost")));
  assert.ok(bad({ acceptedAmounts: [Number.NaN] }).some((m) => m.includes("invented")));
  assert.ok(bad({ dropped: 1, accepted: 0, droppedRowsWithIssue: 0 }).some((m) => m.includes("no reported reason")));
  assert.ok(bad({ missingRequired: ["amount"] }).some((m) => m.includes("required column")));
});
