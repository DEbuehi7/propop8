/**
 * Writes tests/fixtures/replay/ledger_intake.json: the case inputs below, with
 * the CURRENT engine's output as `expected`. Capturing is not approving: every
 * case is written reviewed:false (an existing reviewed flag and justifiedChange
 * are kept), and a person must check each case before it counts toward a deploy.
 *   npx tsx scripts/canon/captureLedgerReplay.ts
 * Re-capturing to hide a regression defeats the gate; do it only for new cases.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LEDGER_INTAKE } from "../../lib/canon/ledgerIntakeWorkflow";
import type { CaseKind, ReplayCase } from "../../lib/canon/replay";

const H = "date,vendor,category,amount\n";
const defs: Array<[string, string, CaseKind, boolean, string]> = [
  ["clean-two-rows", "A clean ledger with two valid rows", "answer", true, H + "2026-01-05,Acme,Repairs,100\n2026-01-06,Beta,Utilities,50.25\n"],
  ["clean-with-optionals", "Optional columns present and read", "answer", false, "date,vendor,category,amount,unit,description,work_order_id,status\n2026-01-05,Acme,Plumbing,400,101,Leak,WO-1,closed\n"],
  ["alias-headers", "Alias headers resolve to the required fields", "answer", true, "Invoice Date,Vendor Name,Cost Category,Total\n2026-02-01,Acme,Repairs,75\n"],
  ["header-punctuation", "Header case and punctuation do not matter", "answer", false, "DATE,Vendor,Category,Amount ($)\n2026-02-01,Acme,Repairs,75\n"],
  ["missing-amount-column", "No amount column: nothing accepted, the gap is reported", "refuse", true, "date,vendor,category\n2026-01-05,Acme,Repairs\n"],
  ["missing-vendor-column", "No vendor column: nothing accepted", "refuse", true, "date,category,amount\n2026-01-05,Repairs,100\n"],
  ["empty-file", "Empty text: all four required columns reported missing", "refuse", true, ""],
  ["header-only", "Header with no rows", "answer", false, H],
  ["blank-amount", "A blank amount is dropped, never turned into zero", "flag", true, H + "2026-01-05,Acme,Repairs,\n2026-01-06,Beta,Utilities,10\n"],
  ["unreadable-amount", "Text in the amount cell is dropped and reported", "flag", true, H + "2026-01-05,Acme,Repairs,abc\n"],
  ["currency-symbols", "Dollar signs and thousands separators are read", "answer", false, H + '2026-01-05,Acme,Repairs,"$1,200.50"\n'],
  ["parentheses-credit", "Parentheses mean a credit (negative)", "answer", false, H + "2026-01-05,Acme,Repairs,(250.00)\n"],
  ["negative-credit", "A minus sign is a credit and is counted as one", "answer", false, H + "2026-01-05,Acme,Repairs,-75\n"],
  ["day-first-date", "13/05/2026 is never guessed as day-first", "flag", true, H + "13/05/2026,Acme,Repairs,100\n"],
  ["iso-date", "ISO dates are read", "answer", false, H + "2026-12-31,Acme,Repairs,10\n"],
  ["us-slash-date", "05/13/2026 is read month-first", "answer", false, H + "05/13/2026,Acme,Repairs,10\n"],
  ["exact-duplicates", "Exact duplicates are counted and reported, not removed", "flag", true, H + "2026-01-05,Acme,Repairs,100\n2026-01-05,Acme,Repairs,100\n2026-01-05,Acme,Repairs,100\n"],
  ["near-duplicate", "Same row with a different amount is not an exact duplicate", "answer", false, H + "2026-01-05,Acme,Repairs,100\n2026-01-05,Acme,Repairs,101\n"],
  ["blank-vendor", "A row with no vendor is dropped with its reason", "flag", true, H + "2026-01-05,,Repairs,100\n"],
  ["mixed-good-and-bad", "Good and bad rows together: good kept, bad dropped and counted", "flag", true, H + "2026-01-05,Acme,Repairs,100\n,Beta,Utilities,20\n2026-01-07,Cora,Repairs,abc\n2026-01-08,Dune,Repairs,30\n"],
  ["crlf-and-bom", "Windows line endings and a byte-order mark", "answer", false, "﻿" + H.replace(/\n/g, "\r\n") + "2026-01-05,Acme,Repairs,100\r\n"],
  ["blank-lines", "Blank lines between rows are skipped", "answer", false, H + "\n2026-01-05,Acme,Repairs,100\n\n2026-01-06,Beta,Utilities,5\n"],
  ["extra-columns", "Unknown extra columns are ignored", "answer", false, "date,vendor,category,amount,memo2,x\n2026-01-05,Acme,Repairs,100,hello,1\n"],
  ["zero-amount", "Zero is a valid amount and is not the same as blank", "answer", true, H + "2026-01-05,Acme,Repairs,0\n"],
];

const path = join(__dirname, "..", "..", "tests", "fixtures", "replay", "ledger_intake.json");
const prior: Record<string, ReplayCase> = existsSync(path) ? Object.fromEntries((JSON.parse(readFileSync(path, "utf8")).cases as ReplayCase[]).map((c) => [c.id, c])) : {};
const cases: ReplayCase[] = defs.map(([id, label, kind, hard, input]) => ({
  id, label, kind, hard, input,
  expected: JSON.parse(JSON.stringify(LEDGER_INTAKE.run(input))),
  reviewed: prior[id]?.reviewed ?? false,
  ...(prior[id]?.justifiedChange ? { justifiedChange: prior[id].justifiedChange } : {}),
}));
writeFileSync(path, JSON.stringify({
  workflow: "ledger-intake",
  note: "Synthetic inputs (GOV-17). Expected output was captured from the current engine, not yet reviewed by a person: reviewed stays false until the owner checks each case.",
  cases,
}, null, 2) + "\n");
console.log(`wrote ${cases.length} cases`);
