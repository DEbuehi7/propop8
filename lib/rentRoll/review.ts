/**
 * lib/rentRoll/review.ts
 * ----------------------------------------------------------------------------
 * The $199 Rent Roll Integrity Review: deterministic checks on a rent-roll
 * export. It finds the four kinds of problem the offer names (rents that do
 * not match, missing or impossible lease dates, unit statuses that contradict
 * the rest of the row, and charges that do not add up) and says where each
 * one is, by unit and spreadsheet row.
 *
 * Rules (canon GOV-14, GOV-01): every number here is computed from the file;
 * nothing is estimated, scored or predicted. A cell that cannot be read
 * unambiguously is reported as unreadable and never guessed (dates are read
 * the same way as the audit engine: US M/D/YYYY or ISO, day-first rejected).
 * The review date is an input, never the clock, so the same file and date
 * always give the same report.
 *
 * The file needs no tenant names and the review never reads a name column.
 */

import Papa from "papaparse";
import { normHeader, parseLedgerDate, toAmount } from "../auditEngine";

export const RENT_ROLL_REVIEW_VERSION = "1.0.0";

export type RentRollField =
  | "unit" | "status" | "marketRent" | "leaseRent" | "rentCharged"
  | "otherCharges" | "totalCharged" | "leaseStart" | "leaseEnd" | "moveIn";

/** Common export headers, normalised (lowercase letters and digits only). */
export const RENT_ROLL_ALIASES: Record<string, RentRollField> = Object.fromEntries(
  ([
    ["unit", "unit"], ["unitnumber", "unit"], ["unitno", "unit"], ["unitid", "unit"], ["apt", "unit"], ["apartment", "unit"],
    ["status", "status"], ["unitstatus", "status"], ["occupancystatus", "status"], ["occupancy", "status"],
    ["marketrent", "marketRent"], ["market", "marketRent"], ["askingrent", "marketRent"],
    ["leaserent", "leaseRent"], ["contractrent", "leaseRent"], ["rentperlease", "leaseRent"], ["leasedrent", "leaseRent"],
    ["rentcharged", "rentCharged"], ["rentcharge", "rentCharged"], ["chargedrent", "rentCharged"], ["currentrent", "rentCharged"], ["rentbilled", "rentCharged"],
    ["othercharges", "otherCharges"], ["other", "otherCharges"], ["fees", "otherCharges"], ["additionalcharges", "otherCharges"],
    ["totalcharged", "totalCharged"], ["totalcharges", "totalCharged"], ["total", "totalCharged"], ["totalbilled", "totalCharged"],
    ["leasestart", "leaseStart"], ["leasefrom", "leaseStart"], ["leasebegin", "leaseStart"], ["leasestartdate", "leaseStart"],
    ["leaseend", "leaseEnd"], ["leaseto", "leaseEnd"], ["leaseexpiration", "leaseEnd"], ["leaseenddate", "leaseEnd"], ["leaseexp", "leaseEnd"],
    ["movein", "moveIn"], ["moveindate", "moveIn"],
  ] as const).map(([k, v]) => [normHeader(k), v])
);

export type UnitStatus = "occupied" | "notice" | "vacant" | "down" | "unknown";

export function readStatus(raw: string): UnitStatus {
  const s = normHeader(raw);
  if (["occupied", "occ", "current", "leased", "o"].includes(s)) return "occupied";
  if (["notice", "ntv", "noticetovacate", "onnotice"].includes(s)) return "notice";
  if (["vacant", "vac", "v", "vacantready", "vacantunrented", "vacantnotready"].includes(s)) return "vacant";
  if (["down", "offline", "model", "admin", "employee", "nonrevenue"].includes(s)) return "down";
  return "unknown";
}

export type CheckCode =
  | "duplicate_unit"
  | "unknown_status"
  | "rent_mismatch"
  | "occupied_no_rent"
  | "vacant_rent_charged"
  | "vacant_active_lease"
  | "missing_lease_dates"
  | "lease_dates_reversed"
  | "lease_expired"
  | "move_in_after_review"
  | "charges_dont_add_up"
  | "unreadable_amount"
  | "unreadable_date";

/** The four groups the offer promises, plus what the file itself could not tell us. */
export type CheckGroup = "rents" | "lease_dates" | "unit_status" | "charges" | "file";

export const CHECKS: Record<CheckCode, { group: CheckGroup; title: string; doubleCheck: string }> = {
  rent_mismatch: { group: "rents", title: "Rent charged differs from the lease rent", doubleCheck: "Compare the lease (and any renewal or rent change) with what is being billed." },
  occupied_no_rent: { group: "rents", title: "Occupied unit with no rent charged", doubleCheck: "Confirm whether a charge is missing, a concession is intended, or the status is wrong." },
  missing_lease_dates: { group: "lease_dates", title: "Occupied unit missing a lease start or end date", doubleCheck: "Find the signed lease and enter both dates." },
  lease_dates_reversed: { group: "lease_dates", title: "Lease ends before it starts", doubleCheck: "One of the two dates was probably typed wrong; check the lease." },
  lease_expired: { group: "lease_dates", title: "Occupied unit whose lease end date has passed", doubleCheck: "Confirm the renewal or month-to-month terms and update the end date." },
  move_in_after_review: { group: "lease_dates", title: "Occupied unit with a move-in date after the review date", doubleCheck: "Check the move-in date and the unit's status." },
  vacant_rent_charged: { group: "unit_status", title: "Vacant unit with rent charged", doubleCheck: "Either the unit is occupied or the charge should be reversed." },
  vacant_active_lease: { group: "unit_status", title: "Vacant unit with a lease that has not ended", doubleCheck: "Check whether the resident moved out early or the status is wrong." },
  duplicate_unit: { group: "unit_status", title: "Unit listed more than once", doubleCheck: "Keep one row per unit; check whether charges were doubled." },
  unknown_status: { group: "unit_status", title: "Unit status not recognised", doubleCheck: "Use one of: occupied, notice, vacant, down." },
  charges_dont_add_up: { group: "charges", title: "Rent plus other charges does not equal the total charged", doubleCheck: "Find the missing or extra line item behind the difference." },
  unreadable_amount: { group: "file", title: "Amount could not be read", doubleCheck: "Fix the cell; amounts are never guessed." },
  unreadable_date: { group: "file", title: "Date could not be read", doubleCheck: "Use MM/DD/YYYY or YYYY-MM-DD; day-first dates are never guessed." },
};

export interface RentRollFinding {
  code: CheckCode;
  unit: string;
  /** Spreadsheet row number (the header is row 1). */
  row: number;
  detail: string;
}

export interface RentRollSummary {
  rowsRead: number;
  units: number;
  occupied: number;
  notice: number;
  vacant: number;
  down: number;
  unknownStatus: number;
  /** (occupied + notice) / units with a known status, or null with none. */
  physicalOccupancy: number | null;
  totalRentCharged: number;
  totalCharged: number;
  unitsFlagged: number;
}

export interface RentRollReview {
  version: string;
  asOf: string;
  fieldsFound: RentRollField[];
  fieldsMissing: RentRollField[];
  summary: RentRollSummary;
  findings: RentRollFinding[];
}

/** The columns a review needs; without them it stops and says which are missing. */
export const REQUIRED_RENT_ROLL_FIELDS: RentRollField[] = ["unit", "status", "rentCharged"];

const CENT = 0.005;
const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

export class RentRollError extends Error {
  constructor(message: string, readonly missing: RentRollField[]) {
    super(message);
  }
}

/**
 * Review a rent-roll CSV as of a date (YYYY-MM-DD). Throws RentRollError when
 * a required column is missing; every other problem becomes a finding.
 */
export function reviewRentRoll(csv: string, asOf: string): RentRollReview {
  const asOfT = parseLedgerDate(asOf);
  if (asOfT === null || !/^\d{4}-\d{2}-\d{2}$/.test(asOf)) throw new RentRollError(`review date must be YYYY-MM-DD, got "${asOf}"`, []);

  const parsed = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true, transformHeader: (h) => normHeader(h) });
  const colOf: Partial<Record<RentRollField, string>> = {};
  for (const h of parsed.meta.fields ?? []) {
    const f = RENT_ROLL_ALIASES[h];
    if (f && !colOf[f]) colOf[f] = h;
  }
  const all = Object.values(RENT_ROLL_ALIASES).filter((v, i, a) => a.indexOf(v) === i);
  const fieldsFound = all.filter((f) => colOf[f]);
  const fieldsMissing = all.filter((f) => !colOf[f]);
  const missingRequired = REQUIRED_RENT_ROLL_FIELDS.filter((f) => !colOf[f]);
  if (missingRequired.length) throw new RentRollError(`missing column(s): ${missingRequired.join(", ")}`, missingRequired);

  const findings: RentRollFinding[] = [];
  const cell = (r: Record<string, string>, f: RentRollField) => (colOf[f] ? String(r[colOf[f]!] ?? "").trim() : "");
  const seen = new Map<string, number>();
  const s: RentRollSummary = { rowsRead: 0, units: 0, occupied: 0, notice: 0, vacant: 0, down: 0, unknownStatus: 0, physicalOccupancy: null, totalRentCharged: 0, totalCharged: 0, unitsFlagged: 0 };

  parsed.data.forEach((r, i) => {
    const row = i + 2;
    const unit = cell(r, "unit");
    if (!unit) return;
    s.rowsRead++;
    const add = (code: CheckCode, detail: string) => findings.push({ code, unit, row, detail });

    const key = unit.toLowerCase();
    if (seen.has(key)) add("duplicate_unit", `also on row ${seen.get(key)}`);
    else seen.set(key, row);

    const status = readStatus(cell(r, "status"));
    if (status === "unknown") add("unknown_status", `status "${cell(r, "status")}"`);
    if (!seen.has(key) || seen.get(key) === row) {
      if (status === "unknown") s.unknownStatus++;
      else s[status]++;
    }

    const amount = (f: RentRollField, label: string): number | null => {
      const raw = cell(r, f);
      if (!raw) return null;
      const n = toAmount(raw);
      if (Number.isNaN(n)) { add("unreadable_amount", `${label} "${raw}"`); return null; }
      return n;
    };
    const date = (f: RentRollField, label: string): number | null => {
      const raw = cell(r, f);
      if (!raw) return null;
      const t = parseLedgerDate(raw);
      if (t === null) add("unreadable_date", `${label} "${raw}"`);
      return t;
    };

    const rent = amount("rentCharged", "rent charged");
    const leaseRent = amount("leaseRent", "lease rent");
    const other = amount("otherCharges", "other charges");
    const total = amount("totalCharged", "total charged");
    const start = date("leaseStart", "lease start");
    const end = date("leaseEnd", "lease end");
    const moveIn = date("moveIn", "move-in");
    const lives = status === "occupied" || status === "notice";

    s.totalRentCharged += rent ?? 0;
    s.totalCharged += total ?? (rent ?? 0) + (other ?? 0);

    if (rent !== null && leaseRent !== null && Math.abs(rent - leaseRent) > CENT)
      add("rent_mismatch", `charged ${money(rent)}, lease ${money(leaseRent)} (${rent > leaseRent ? "+" : "−"}${money(Math.abs(rent - leaseRent))})`);
    const rentUnreadable = rent === null && cell(r, "rentCharged") !== "";
    if (lives && !rentUnreadable && (rent === null || Math.abs(rent) <= CENT))
      add("occupied_no_rent", rent === null ? "rent charged is blank" : "rent charged is $0.00");
    if (status === "vacant" && rent !== null && rent > CENT) add("vacant_rent_charged", `${money(rent)} charged`);
    if (status === "vacant" && end !== null && end >= asOfT) add("vacant_active_lease", `lease runs to ${iso(end)}`);
    if (lives && colOf.leaseStart && colOf.leaseEnd && (!cell(r, "leaseStart") || !cell(r, "leaseEnd")))
      add("missing_lease_dates", [!cell(r, "leaseStart") && "no start", !cell(r, "leaseEnd") && "no end"].filter(Boolean).join(", "));
    if (start !== null && end !== null && end < start) add("lease_dates_reversed", `starts ${iso(start)}, ends ${iso(end)}`);
    if (lives && end !== null && end < asOfT && !(start !== null && end < start)) add("lease_expired", `ended ${iso(end)}`);
    if (lives && moveIn !== null && moveIn > asOfT) add("move_in_after_review", `move-in ${iso(moveIn)}`);
    if (rent !== null && total !== null && colOf.otherCharges) {
      const expected = rent + (other ?? 0);
      if (Math.abs(expected - total) > CENT)
        add("charges_dont_add_up", `${money(rent)} + ${money(other ?? 0)} = ${money(expected)}, total says ${money(total)}`);
    }
  });

  s.units = seen.size;
  const known = s.occupied + s.notice + s.vacant + s.down;
  s.physicalOccupancy = known ? (s.occupied + s.notice) / known : null;
  s.totalRentCharged = Math.round(s.totalRentCharged * 100) / 100;
  s.totalCharged = Math.round(s.totalCharged * 100) / 100;
  s.unitsFlagged = new Set(findings.map((f) => f.unit.toLowerCase())).size;
  return { version: RENT_ROLL_REVIEW_VERSION, asOf, fieldsFound, fieldsMissing, summary: s, findings };
}
