/**
 * scripts/rentroll-review.ts
 * ----------------------------------------------------------------------------
 * Runs the Rent Roll Integrity Review on a customer's CSV, on this machine
 * only, and writes a plain-text report beside it. Nothing is sent anywhere.
 *
 *   npm run rentroll -- reviews/acme/rent-roll.csv --as-of 2026-12-01
 *
 * Keep customer files under reviews/ (git-ignored) and delete them on the
 * Privacy Policy schedule. See docs/audit/RENT_ROLL_REVIEW_SOP.md.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { reviewRentRoll, CHECKS, RentRollError, type CheckGroup } from "../lib/rentRoll/review";

const GROUPS: Array<[CheckGroup, string]> = [
  ["rents", "Rents that do not match"],
  ["lease_dates", "Lease dates missing or impossible"],
  ["unit_status", "Unit status contradicts the row"],
  ["charges", "Charges that do not add up"],
  ["file", "Cells the review could not read"],
];

function main(argv: string[]): number {
  const file = argv.find((a) => !a.startsWith("--"));
  const i = argv.indexOf("--as-of");
  const asOf = i >= 0 ? argv[i + 1] : undefined;
  if (!file || !asOf) {
    console.error("usage: npm run rentroll -- <rent-roll.csv> --as-of YYYY-MM-DD");
    return 2;
  }
  let r;
  try {
    r = reviewRentRoll(readFileSync(file, "utf8"), asOf);
  } catch (e) {
    if (e instanceof RentRollError) { console.error(`cannot review: ${e.message}`); return 1; }
    throw e;
  }
  const s = r.summary;
  const out: string[] = [
    "Rent Roll Integrity Review",
    `Rent roll as of ${r.asOf} · review engine v${r.version}`,
    "",
    `Units: ${s.units} (${s.rowsRead} rows read)`,
    `Occupied or on notice: ${s.occupied + s.notice} · Vacant: ${s.vacant} · Down: ${s.down} · Status not recognised: ${s.unknownStatus}`,
    `Units to double-check: ${s.unitsFlagged}`,
    `Columns read: ${r.fieldsFound.join(", ")}`,
    `Columns not in this file (those checks were skipped): ${r.fieldsMissing.join(", ") || "none"}`,
  ];
  for (const [g, title] of GROUPS) {
    const items = r.findings.filter((f) => CHECKS[f.code].group === g);
    if (g === "file" && !items.length) continue;
    out.push("", `${title} (${items.length})`);
    if (!items.length) out.push("  Nothing found.");
    for (const f of items) out.push(`  Unit ${f.unit}, row ${f.row}: ${CHECKS[f.code].title}. ${f.detail}.`, `    Double-check: ${CHECKS[f.code].doubleCheck}`);
  }
  out.push("", "Every item comes from arithmetic and date checks on the export. It lists what to double-check against the lease or ledger; it is not legal, tax or accounting advice and promises no dollar result.");
  const dest = file.replace(/\.csv$/i, "") + ".review.txt";
  writeFileSync(dest, out.join("\n") + "\n");
  console.log(`wrote ${dest} (${r.findings.length} items, ${s.unitsFlagged} units)`);
  return 0;
}

process.exitCode = main(process.argv.slice(2));
