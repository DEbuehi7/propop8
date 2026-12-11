/**
 * Replay harness for the promotion gate (GOV-35). A workflow is a deterministic
 * function; a case is an input with the approved output; a candidate is replayed
 * over the same cases and judged by promotionDecision. Nothing here calls a
 * model, the network or a database.
 *
 * Rules the harness enforces and never relaxes:
 *   - a mismatch on a hard case, or any invariant violation on any case, is a
 *     hard-constraint failure (it vetoes the candidate whatever else passes);
 *   - a mismatch on any case counts against it unless the case records a
 *     justifiedChange written by a person;
 *   - cases nobody has reviewed can hold a candidate but never clear one: a run
 *     with unreviewed cases cannot reach "ready_to_deploy", even with approval.
 */
import { promotionDecision, type PromotionDecision, type PromotionRun } from "./rules";
import { stableStringify } from "./index";

export type CaseKind = "answer" | "refuse" | "flag";

export interface ReplayCase {
  id: string;
  label: string;
  /** What the approved workflow is expected to do with this input. */
  kind: CaseKind;
  /** A failure on this case vetoes a candidate (GOV-35). */
  hard: boolean;
  input: unknown;
  /** The approved output, JSON-serializable. */
  expected: unknown;
  /** True only after a person has checked this case and its expected output. */
  reviewed: boolean;
  /** A person's reason for an intended change from `expected`; makes a mismatch acceptable. */
  justifiedChange?: string;
}

export interface Workflow {
  name: string;
  /** Deterministic and JSON-serializable output. */
  run: (input: unknown) => unknown;
  /** Rules that must hold for EVERY output, reported by name. Empty list means fine. */
  invariants: (input: unknown, output: unknown) => string[];
}

export interface ReplayReport {
  workflow: string;
  casesRun: number;
  mismatches: string[];
  invariantViolations: string[];
  unreviewed: string[];
  run: PromotionRun;
  decision: PromotionDecision;
}

export function replay(
  workflow: Workflow,
  cases: readonly ReplayCase[],
  versions: PromotionRun["versions"],
  humanApproved: boolean,
): ReplayReport {
  const mismatches: string[] = [];
  const invariantViolations: string[] = [];
  const hardFailures: string[] = [];
  let passed = 0;

  for (const c of cases) {
    const out = JSON.parse(JSON.stringify(workflow.run(c.input)));
    const same = stableStringify(out) === stableStringify(c.expected);
    const justified = !same && Boolean(c.justifiedChange && c.justifiedChange.trim());
    if (same || justified) passed++;
    else mismatches.push(c.id);
    if (!same && c.hard && !justified) hardFailures.push(`${workflow.name}/${c.id}: output differs on a hard case`);
    for (const v of workflow.invariants(c.input, out)) {
      invariantViolations.push(`${c.id}: ${v}`);
      hardFailures.push(`${workflow.name}/${c.id}: invariant broken: ${v}`);
    }
  }

  const unreviewed = cases.filter((c) => !c.reviewed).map((c) => c.id);
  const run: PromotionRun = { casesRun: cases.length, casesPassed: passed, hardConstraintFailures: hardFailures, versions };
  let decision = promotionDecision(run, humanApproved && unreviewed.length === 0);
  if (decision.verdict === "hold_for_human_review" && unreviewed.length > 0 && humanApproved) {
    decision = { verdict: "hold_for_human_review", reasons: [`${unreviewed.length} of ${cases.length} cases are not yet reviewed by a person`] };
  }
  return { workflow: workflow.name, casesRun: cases.length, mismatches, invariantViolations, unreviewed, run, decision };
}
