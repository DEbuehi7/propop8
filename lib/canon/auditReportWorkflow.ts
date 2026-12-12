/**
 * Second replay workflow (GOV-36): what the paid audit says. It wraps the
 * existing parseCsv and runEngine (unchanged) and reduces the report to the
 * statements a reader relies on: each finding's category, claim type, amount
 * and source rows, the spend table, the window and the net ledger.
 * Everything is deterministic: the as-of date is part of the input.
 */
import { parseCsv, runEngine, type ClaimType } from "../auditEngine";
import type { Workflow } from "./replay";

export interface AuditReportInput { csv: string; asOf: string }

export interface AuditReportSummary {
  totalRows: number;
  droppedRows: number;
  netLedger: number;
  reviewTriggerCount: number;
  window: { firstDate: string; lastDate: string; latestMonth: string; baselineMonths: string[]; partialMonthExcluded: string | null } | null;
  spendTable: { category: string; thisPeriod: string; baseline: string; variancePct: number; baselineUsable: boolean }[];
  findings: { id: string; category: string; title: string; amount: string; claimType: ClaimType; include: boolean; sourceRows: number[]; recommendation: string; description: string }[];
}

const CLAIM_TYPES: readonly string[] = ["FACT", "CALCULATION", "INFERENCE", "PREDICTION"];
/** The report reports what to review; it never accuses. */
const ACCUSATION = /\b(fraud|fraudulent|theft|stole|stolen|embezzl\w*|kickback|bribe\w*|crime|criminal)\b/i;

export function summarizeAudit(input: AuditReportInput): AuditReportSummary {
  const parsed = parseCsv(input.csv);
  const r = runEngine(parsed.rows, { asOf: Date.parse(input.asOf) });
  return {
    totalRows: parsed.totalRows,
    droppedRows: parsed.droppedRows,
    netLedger: r.netLedger,
    reviewTriggerCount: r.reviewTriggerCount,
    window: r.window && {
      firstDate: r.window.firstDate, lastDate: r.window.lastDate, latestMonth: r.window.latestMonth,
      baselineMonths: r.window.baselineMonths, partialMonthExcluded: r.window.partialMonthExcluded,
    },
    spendTable: r.spendTable.map((s) => ({ category: s.category, thisPeriod: s.thisPeriod, baseline: s.baseline, variancePct: s.variancePct, baselineUsable: s.baselineUsable })),
    findings: r.findings.map((f) => ({ id: f.id, category: f.category, title: f.title, amount: f.amount, claimType: f.claimType, include: f.include, sourceRows: f.sourceRows, recommendation: f.recommendation, description: f.description })),
  };
}

export const AUDIT_REPORT: Workflow = {
  name: "audit-report",
  run: (input) => summarizeAudit(input as AuditReportInput),
  invariants: (input, output) => {
    const o = output as AuditReportSummary;
    const bad: string[] = [];
    const rows = parseCsv((input as AuditReportInput).csv).rows;
    const real = new Set(rows.map((r) => r.sourceRow));
    const net = Math.round(rows.reduce((n, r) => n + r.amount, 0) * 100) / 100;
    if (Math.abs(net - o.netLedger) > 0.005) bad.push(`net ledger ${o.netLedger} does not equal the sum of accepted rows ${net}`);
    for (const f of o.findings) {
      if (!CLAIM_TYPES.includes(f.claimType)) bad.push(`${f.id} has no valid claim type`);
      if (f.include && f.sourceRows.length === 0) bad.push(`${f.id} is included with no source rows`);
      if (f.sourceRows.some((n) => !real.has(n))) bad.push(`${f.id} cites a row that is not in the ledger`);
      if (ACCUSATION.test(`${f.title} ${f.description} ${f.recommendation}`)) bad.push(`${f.id} uses accusing language`);
    }
    if (o.droppedRows + rows.length !== o.totalRows) bad.push("rows were lost between the ledger and the report");
    return bad;
  },
};
