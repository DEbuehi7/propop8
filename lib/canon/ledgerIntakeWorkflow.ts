/**
 * First replay workflow (GOV-36): paid-audit ledger intake. It wraps the
 * existing validateLedgerText and reduces it to the facts that must not drift:
 * which rows were kept, which were dropped and why, which columns were found,
 * how credits and duplicates were counted. The engine itself is not changed.
 */
import { validateLedgerText } from "../auditEngine";
import type { Workflow } from "./replay";

export interface LedgerIntakeSummary {
  total: number;
  accepted: number;
  dropped: number;
  acceptedAmounts: number[];
  missingRequired: string[];
  issueCounts: Record<string, number>;
  droppedRowsWithIssue: number;
  credits: number;
  creditTotal: number;
  duplicateGroups: number;
  duplicateExtraRows: number;
  earliest: number | null;
  latest: number | null;
}

export function summarizeLedger(csv: string): LedgerIntakeSummary {
  const v = validateLedgerText(csv);
  const nonzero = Object.fromEntries(Object.entries(v.issueCounts).filter(([, n]) => n > 0));
  return {
    total: v.totalRows,
    accepted: v.rows.length,
    dropped: v.droppedRows,
    acceptedAmounts: v.rows.map((r) => r.amount),
    missingRequired: v.columns.missingRequired,
    issueCounts: nonzero,
    droppedRowsWithIssue: new Set(v.issues.filter((i) => i.dropped).map((i) => i.row)).size,
    credits: v.amounts.credits,
    creditTotal: v.amounts.creditTotal,
    duplicateGroups: v.duplicates.groups,
    duplicateExtraRows: v.duplicates.extraRows,
    earliest: v.dates.earliest,
    latest: v.dates.latest,
  };
}

export const LEDGER_INTAKE: Workflow = {
  name: "ledger-intake",
  run: (input) => summarizeLedger(String(input)),
  invariants: (_input, output) => {
    const o = output as LedgerIntakeSummary;
    const bad: string[] = [];
    if (o.accepted + o.dropped !== o.total) bad.push("rows were lost: accepted + dropped must equal total");
    if (o.acceptedAmounts.some((a) => typeof a !== "number" || !Number.isFinite(a))) bad.push("an accepted row has an invented or unreadable amount");
    if (o.droppedRowsWithIssue !== o.dropped) bad.push("a dropped row has no reported reason");
    if (o.missingRequired.length > 0 && o.accepted > 0) bad.push("rows were accepted although a required column is missing");
    return bad;
  },
};
