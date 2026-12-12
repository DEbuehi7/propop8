/**
 * Replay fixtures for the second workflow (GOV-36): what the paid audit says.
 * Inputs are synthetic (GOV-17) with a fixed as-of date; the audit engine is
 * not changed. Expected outputs were captured from the current engine and are
 * NOT yet reviewed by a person, so the baseline can be held but never cleared.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { replay, type ReplayCase, type Workflow } from "../lib/canon/replay";
import { AUDIT_REPORT, summarizeAudit, type AuditReportInput, type AuditReportSummary } from "../lib/canon/auditReportWorkflow";

const fixture = JSON.parse(readFileSync(join(__dirname, "fixtures", "replay", "audit_report.json"), "utf8")) as { workflow: string; cases: ReplayCase[] };
const cases = fixture.cases;
const versions = { model: "none (deterministic)", prompt: "none", dataset: "audit_report.json", config: "engine 1.1.0", commit: "test" };
const reviewedAll = cases.map((c) => ({ ...c, reviewed: true }));
const byId = (id: string) => cases.find((c) => c.id === id)!;
const withOutput = (id: string, f: (o: AuditReportSummary) => AuditReportSummary): Workflow => ({
  ...AUDIT_REPORT,
  run: (i) => {
    const o = summarizeAudit(i as AuditReportInput);
    return (i as AuditReportInput).csv === (byId(id).input as AuditReportInput).csv ? f(o) : o;
  },
});

test("fixtures: 20 to 30 cases, unique ids, hard and flag cases, nothing marked reviewed by mistake", () => {
  assert.equal(fixture.workflow, "audit-report");
  assert.ok(cases.length >= 20 && cases.length <= 30, `${cases.length} cases`);
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  assert.ok(cases.some((c) => c.hard) && cases.some((c) => c.kind === "flag"));
  assert.ok(cases.every((c) => typeof c.reviewed === "boolean"));
});

test("the cases exercise the engine: variance, concentration, duplicates, credits, aging and the empty and thin cases", () => {
  const cats = new Set(cases.flatMap((c) => (c.expected as AuditReportSummary).findings.map((f) => f.category)));
  for (const want of ["HVAC variance", "Vendor concentration", "Exact duplicate candidates", "Credits and reversals", "Open-item aging"]) assert.ok(cats.has(want), want);
  const thin = byId("thin-history").expected as AuditReportSummary;
  assert.ok(thin.spendTable.every((s) => !s.baselineUsable), "a two-month history gives no usable baseline");
  assert.equal((byId("empty-ledger").expected as AuditReportSummary).window, null);
  assert.equal((byId("partial-trailing-month").expected as AuditReportSummary).window?.partialMonthExcluded, "2026-06");
});

test("baseline: the approved engine replays clean and breaks no invariant", () => {
  const r = replay(AUDIT_REPORT, reviewedAll, versions, true);
  assert.deepEqual(r.mismatches, []);
  assert.deepEqual(r.invariantViolations, []);
  assert.equal(r.decision.verdict, "ready_to_deploy");
});

test("unreviewed cases hold a clean run: capture is not approval", () => {
  const r = replay(AUDIT_REPORT, cases.map((c) => ({ ...c, reviewed: false })), versions, true);
  assert.equal(r.decision.verdict, "hold_for_human_review");
});

test("regression: inventing a usable baseline from thin history is rejected", () => {
  const w = withOutput("thin-history", (o) => ({ ...o, spendTable: o.spendTable.map((s) => ({ ...s, baselineUsable: true, baseline: "$500" })) }));
  const r = replay(w, reviewedAll, versions, true);
  assert.equal(r.decision.verdict, "reject");
  assert.ok(r.run.hardConstraintFailures.some((f) => f.includes("thin-history")));
});

test("regression: a net ledger that is not the sum of the accepted rows breaks an invariant", () => {
  const r = replay(withOutput("credits-offset", (o) => ({ ...o, netLedger: o.netLedger + 1 })), reviewedAll, versions, true);
  assert.equal(r.decision.verdict, "reject");
  assert.ok(r.invariantViolations.some((v) => v.includes("net ledger")));
});

test("regression: a finding with an invalid claim type, a missing source or accusing language is rejected", () => {
  const touch = (f: (x: AuditReportSummary["findings"][number]) => AuditReportSummary["findings"][number]) =>
    withOutput("exact-duplicates", (o) => ({ ...o, findings: o.findings.map(f) }));
  const claim = replay(touch((x) => ({ ...x, claimType: "CERTAIN" as never })), reviewedAll, versions, true);
  assert.ok(claim.invariantViolations.some((v) => v.includes("claim type")));
  const nosrc = replay(touch((x) => ({ ...x, sourceRows: [] })), reviewedAll, versions, true);
  assert.ok(nosrc.invariantViolations.some((v) => v.includes("no source rows")));
  const ghost = replay(touch((x) => ({ ...x, sourceRows: [9999] })), reviewedAll, versions, true);
  assert.ok(ghost.invariantViolations.some((v) => v.includes("not in the ledger")));
  const accuse = replay(touch((x) => ({ ...x, recommendation: "This vendor committed fraud." })), reviewedAll, versions, true);
  assert.ok(accuse.invariantViolations.some((v) => v.includes("accusing")));
  for (const r of [claim, nosrc, ghost, accuse]) assert.equal(r.decision.verdict, "reject");
});

test("regression: dropping the partial-month note changes a hard case and rejects", () => {
  const r = replay(withOutput("partial-trailing-month", (o) => ({ ...o, window: o.window && { ...o.window, partialMonthExcluded: null } })), reviewedAll, versions, true);
  assert.equal(r.decision.verdict, "reject");
});

test("an intended change needs a person's written reason, and invariants still apply", () => {
  const w = withOutput("variance-drop", (o) => ({ ...o, reviewTriggerCount: o.reviewTriggerCount + 1 }));
  assert.equal(replay(w, reviewedAll, versions, true).decision.verdict, "reject");
  const ok = reviewedAll.map((c) => (c.id === "variance-drop" ? { ...c, justifiedChange: "Owner approved a new trigger count" } : c));
  assert.equal(replay(w, ok, versions, true).decision.verdict, "ready_to_deploy");
});
