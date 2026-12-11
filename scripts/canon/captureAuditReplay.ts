/**
 * Writes tests/fixtures/replay/audit_report.json: synthetic ledgers built here
 * (plus the two repo audit ledgers) with the CURRENT engine's report summary as
 * `expected`. Capturing is not approving: every case is reviewed:false until a
 * person checks it; existing reviewed flags and justifiedChange are kept.
 *   npx tsx scripts/canon/captureAuditReplay.ts
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AUDIT_REPORT, type AuditReportInput } from "../../lib/canon/auditReportWorkflow";
import type { CaseKind, ReplayCase } from "../../lib/canon/replay";

const root = join(__dirname, "..", "..");
const AS_OF = "2026-08-01T00:00:00Z";
type R = [date: string, vendor: string, category: string, amount: number | string, extra?: { unit?: string; status?: string; opened?: string; wo?: string }];
const csv = (rows: R[]) =>
  "date,vendor,category,amount,unit,work_order_id,status,opened_date\n" +
  rows.map(([d, v, c, a, x]) => [d, v, c, a, x?.unit ?? "", x?.wo ?? "", x?.status ?? "", x?.opened ?? ""].join(",")).join("\n") + "\n";
const months = (m: string[], f: (m: string, i: number) => R[]) => m.flatMap((x, i) => f(x, i));
const M6 = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"];
const LAST: Record<string, number> = { "01": 31, "02": 28, "03": 31, "04": 30, "05": 31, "06": 30 };
/** Last calendar day of a 2026 month: the engine only treats a month as complete when the data reaches its end. */
const last = (m: string) => `${m}-${LAST[m.slice(5)]}`;
const flat = (cat: string, vendor: string, amt: number) => (m: string) => [[last(m), vendor, cat, amt] as R];

const defs: Array<[string, string, CaseKind, boolean, string]> = [
  ["repo-golden-ledger", "The repo's own synthetic audit ledger", "answer", true, readFileSync(join(root, "tests/fixtures/audit_ledger.csv"), "utf8")],
  ["repo-aging-ledger", "The repo's synthetic ledger with open work orders", "answer", true, readFileSync(join(root, "tests/fixtures/audit_ledger_aging.csv"), "utf8")],
  ["flat-spend", "Six steady months across three categories: nothing to review", "answer", true, csv(months(M6, (m) => [...flat("HVAC", "Cool Air", 500)(m), ...flat("Plumbing", "Delta", 300)(m), ...flat("Paint", "Hue", 200)(m)]))],
  ["variance-spike", "HVAC triples in the latest complete month", "flag", true, csv(months(M6, (m, i) => flat("HVAC", "Cool Air", i === 5 ? 1500 : 500)(m).concat(flat("Plumbing", "Delta", 300)(m))))],
  ["variance-drop", "HVAC falls by two thirds in the latest month", "flag", false, csv(months(M6, (m, i) => flat("HVAC", "Cool Air", i === 5 ? 150 : 500)(m).concat(flat("Plumbing", "Delta", 300)(m))))],
  ["two-category-spike", "Two categories spike together", "flag", false, csv(months(M6, (m, i) => [...flat("HVAC", "Cool Air", i === 5 ? 1500 : 500)(m), ...flat("Plumbing", "Delta", i === 5 ? 900 : 300)(m), ...flat("Paint", "Hue", 200)(m)]))],
  ["single-vendor-concentration", "One vendor takes almost all spend", "flag", true, csv(months(M6, (m) => [[`${m}-05`, "Mega Repair", "HVAC", 900], [last(m), "Tiny Co", "HVAC", 50]]))],
  ["balanced-vendors", "Five vendors share spend evenly", "answer", false, csv(months(M6, (m) => ["A", "B", "C", "D", "E"].map((v, k) => [k === 4 ? last(m) : `${m}-0${k + 1}`, `Vendor ${v}`, "Repairs", 200] as R)))],
  ["exact-duplicates", "The same invoice appears three times", "flag", true, csv([...months(M6, flat("HVAC", "Cool Air", 500)), ["2026-06-12", "Dup Co", "Plumbing", 410], ["2026-06-12", "Dup Co", "Plumbing", 410], ["2026-06-12", "Dup Co", "Plumbing", 410]])],
  ["near-duplicate", "Same vendor and day, different amounts: not a duplicate", "answer", false, csv([...months(M6, flat("HVAC", "Cool Air", 500)), ["2026-06-12", "Dup Co", "Plumbing", 410], ["2026-06-12", "Dup Co", "Plumbing", 411]])],
  ["thin-history", "Two months only: no baseline may be claimed", "flag", true, csv(months(["2026-05", "2026-06"], (m) => [...flat("HVAC", "Cool Air", 500)(m), ...flat("Plumbing", "Delta", 300)(m)]))],
  ["partial-trailing-month", "Data stops mid-month: the partial month is excluded and said so", "flag", true, csv([...months(M6.slice(0, 5), flat("HVAC", "Cool Air", 500)), ["2026-06-03", "Cool Air", "HVAC", 4000]])],
  ["credits-offset", "Credits reduce the net ledger", "answer", false, csv([...months(M6, flat("HVAC", "Cool Air", 500)), ["2026-06-15", "Cool Air", "HVAC", -300]])],
  ["open-work-orders-aged", "Work orders open well beyond the review window", "flag", true, csv([...months(M6, flat("HVAC", "Cool Air", 500)), ["2026-02-01", "Delta", "Plumbing", 200, { wo: "WO-1", status: "open", opened: "2026-02-01" }], ["2026-03-01", "Delta", "Plumbing", 200, { wo: "WO-2", status: "open", opened: "2026-03-01" }]])],
  ["closed-work-orders", "Old but closed work orders are not aged findings", "answer", false, csv([...months(M6, flat("HVAC", "Cool Air", 500)), ["2026-02-01", "Delta", "Plumbing", 200, { wo: "WO-1", status: "closed", opened: "2026-02-01" }]])],
  ["dropped-rows", "Unreadable rows are dropped and counted, never guessed", "flag", true, csv([...months(M6, flat("HVAC", "Cool Air", 500)), ["2026-06-15", "Cool Air", "HVAC", "abc"], ["2026-06-16", "", "HVAC", 40]])],
  ["empty-ledger", "Header only: no window, no findings", "answer", true, csv([])],
  ["single-row", "One row: nothing can be concluded", "answer", true, csv([["2026-06-10", "Acme", "HVAC", 100]])],
  ["same-day-all", "Every row on one day", "answer", false, csv([["2026-06-10", "Acme", "HVAC", 100], ["2026-06-10", "Beta", "Paint", 50]])],
  ["new-category-no-baseline", "A category appears only in the latest month: no variance may be invented", "flag", true, csv(months(M6, (m, i) => flat("HVAC", "Cool Air", 500)(m).concat(i === 5 ? [[`${m}-12`, "NewCo", "Roofing", 2000] as R] : [])))],
  ["single-large-invoice", "One large invoice dominates the latest month", "flag", false, csv(months(M6, (m, i) => i === 5 ? [[`${m}-02`, "Cool Air", "HVAC", 2500], [last(m), "Cool Air", "HVAC", 100]] : flat("HVAC", "Cool Air", 500)(m)))],
  ["category-case-differs", "HVAC and hvac spelled differently", "answer", false, csv(months(M6, (m, i) => [[last(m), "Cool Air", i % 2 ? "hvac" : "HVAC", 500] as R]))],
];

const path = join(root, "tests", "fixtures", "replay", "audit_report.json");
const prior: Record<string, ReplayCase> = existsSync(path) ? Object.fromEntries((JSON.parse(readFileSync(path, "utf8")).cases as ReplayCase[]).map((c) => [c.id, c])) : {};
const cases: ReplayCase[] = defs.map(([id, label, kind, hard, text]) => {
  const input: AuditReportInput = { csv: text, asOf: AS_OF };
  return {
    id, label, kind, hard, input,
    expected: JSON.parse(JSON.stringify(AUDIT_REPORT.run(input))),
    reviewed: prior[id]?.reviewed ?? false,
    ...(prior[id]?.justifiedChange ? { justifiedChange: prior[id].justifiedChange } : {}),
  };
});
writeFileSync(path, JSON.stringify({
  workflow: "audit-report",
  note: "Synthetic inputs (GOV-17) with a fixed as-of date. Expected output was captured from the current engine and is not yet reviewed by a person: reviewed stays false until the owner checks each case.",
  cases,
}, null, 1) + "\n");
console.log(`wrote ${cases.length} cases`);
import type { AuditReportSummary } from "../../lib/canon/auditReportWorkflow";
for (const c of cases) {
  const e = c.expected as AuditReportSummary;
  console.log(c.id.padEnd(28), "rows", e.totalRows, "drop", e.droppedRows, "findings", e.findings.map((f) => f.claimType[0] + ":" + f.category).join(" | ").slice(0, 90), "invariants", AUDIT_REPORT.invariants(c.input, c.expected).length);
}
