/**
 * The $199 Rent Roll Integrity Review engine (lib/rentRoll/review.ts) and the
 * synthetic sample behind the public sample report.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { reviewRentRoll, readStatus, RentRollError, CHECKS } from "../lib/rentRoll/review";
import { SAMPLE_RENT_ROLL_CSV, SAMPLE_AS_OF } from "../lib/rentRoll/sample";

const H = "Unit,Status,Lease Rent,Rent Charged,Other Charges,Total Charged,Lease Start,Lease End,Move In";
const codes = (csv: string, asOf = "2026-12-01") => reviewRentRoll(csv, asOf).findings.map((f) => `${f.unit}:${f.code}`);

test("sample: every planted problem is found, and nothing else", () => {
  const r = reviewRentRoll(SAMPLE_RENT_ROLL_CSV, SAMPLE_AS_OF);
  assert.deepEqual(r.findings.map((f) => `${f.row}:${f.unit}:${f.code}`), [
    "5:104:rent_mismatch",
    "8:107:missing_lease_dates",
    "11:110:vacant_rent_charged",
    "16:203:lease_expired",
    "19:206:charges_dont_add_up",
    "22:209:rent_mismatch",
    "22:209:occupied_no_rent",
    "25:211:duplicate_unit",
    "26:212:lease_dates_reversed",
  ]);
  assert.equal(r.summary.units, 24);
  assert.equal(r.summary.rowsRead, 25);
  assert.equal(r.summary.unitsFlagged, 8);
  assert.equal(r.summary.occupied + r.summary.notice, 22);
  assert.equal(r.summary.vacant, 2);
});

test("sample: the same file and date always give the same report", () => {
  assert.deepEqual(reviewRentRoll(SAMPLE_RENT_ROLL_CSV, SAMPLE_AS_OF), reviewRentRoll(SAMPLE_RENT_ROLL_CSV, SAMPLE_AS_OF));
});

test("sample: no name column, and the review never echoes one", () => {
  assert.ok(!/name|tenant|resident/i.test(SAMPLE_RENT_ROLL_CSV.split("\n")[0]));
  const r = reviewRentRoll("Unit,Tenant Name,Status,Rent Charged\n1,Jane Example,Occupied,0", "2026-12-01");
  assert.ok(!JSON.stringify(r).includes("Jane"));
});

test("missing required columns stop the review and name them", () => {
  assert.throws(() => reviewRentRoll("Unit,Rent\n1,100", "2026-12-01"), (e: unknown) => e instanceof RentRollError && e.missing.join() === "status,rentCharged");
  assert.throws(() => reviewRentRoll(`${H}\n`, "12/01/2026"), RentRollError);
});

test("unreadable cells are reported, never guessed", () => {
  assert.deepEqual(codes(`${H}\n1,Occupied,1000,10 CR,0,1000,2026-01-01,2027-01-31,2026-01-01`), ["1:unreadable_amount"]);
  assert.deepEqual(codes(`${H}\n1,Occupied,1000,1000,0,1000,25/01/2026,2027-01-31,2026-01-01`), ["1:unreadable_date"]);
});

test("each check fires on its own case", () => {
  assert.deepEqual(codes(`${H}\n1,Occupied,1000,1000,0,1000,2026-01-01,2027-01-31,2026-12-15`), ["1:move_in_after_review"]);
  assert.deepEqual(codes(`${H}\n1,Vacant,,0,0,0,2026-01-01,2027-01-31,`), ["1:vacant_active_lease"]);
  assert.deepEqual(codes(`${H}\n1,Rented?,1000,1000,0,1000,2026-01-01,2027-01-31,2026-01-01`), ["1:unknown_status"]);
  assert.deepEqual(codes(`${H}\n1,Notice,1000,,0,0,2026-01-01,2027-01-31,2026-01-01`), ["1:occupied_no_rent"]);
  assert.deepEqual(codes(`${H}\n1,Occupied,1000,1000,0,1000,2026-01-01,2027-01-31,2026-01-01`), []);
});

test("statuses: common export words map to the four states", () => {
  assert.equal(readStatus("Occupied"), "occupied");
  assert.equal(readStatus("NTV"), "notice");
  assert.equal(readStatus("Vacant-Unrented"), "vacant");
  assert.equal(readStatus("Model"), "down");
  assert.equal(readStatus("??"), "unknown");
});

test("every check has a plain-language title and a next step", () => {
  for (const c of Object.values(CHECKS)) assert.ok(c.title.length > 10 && c.doubleCheck.length > 10);
});

test("the sample page says the data is synthetic and never promises savings", () => {
  const page = readFileSync(join(__dirname, "..", "app", "sample-review", "page.tsx"), "utf8");
  assert.match(page, /SYNTHETIC/);
  assert.match(page, /made-up/);
  assert.ok(!/save you|guarantee|will recover/i.test(page));
});
