/**
 * Pure AI v1: the spending governor. Defaults spend nothing; concurrent runs
 * cannot pass the cap; unclear outcomes keep their reservation.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { Budget, BudgetError, budgetConfig } from "../../lib/pure/budget";
import { tmp } from "./fixtures";

test("budget: defaults are paid off and a $0 cap", () => {
  assert.deepEqual(budgetConfig({}), { allowPaid: false, monthlyCapUsd: 0 });
  assert.deepEqual(budgetConfig({ PURE_ALLOW_PAID: "yes", PURE_MONTHLY_CAP_USD: "abc" }), { allowPaid: false, monthlyCapUsd: 0 });
  assert.deepEqual(budgetConfig({ PURE_ALLOW_PAID: "true", PURE_MONTHLY_CAP_USD: "1" }), { allowPaid: true, monthlyCapUsd: 1 });
});

test("budget: refuses when paid is off, the cap is $0, the price is unknown or the cap would be passed", async () => {
  const code = (c: string) => (e: unknown) => e instanceof BudgetError && e.code === c;
  await assert.rejects(new Budget(tmp("b1"), budgetConfig({})).reserve("claude", "m", 0.01), code("paid_disabled"));
  await assert.rejects(new Budget(tmp("b2"), budgetConfig({ PURE_ALLOW_PAID: "true" })).reserve("claude", "m", 0.01), code("cap_zero"));
  const b = new Budget(tmp("b3"), { allowPaid: true, monthlyCapUsd: 1 });
  await assert.rejects(b.reserve("openai", "unknown", null), code("price_unknown"));
  await assert.rejects(b.reserve("claude", "m", 1.5), code("over_cap"));
  assert.equal(await b.spentThisMonth(), 0, "refusals reserve nothing");
});

test("budget: two runs at once cannot both pass the cap", async () => {
  const home = tmp("race");
  const runs = Array.from({ length: 5 }, () => new Budget(home, { allowPaid: true, monthlyCapUsd: 1 }).reserve("claude", "m", 0.6));
  const settled = await Promise.allSettled(runs);
  assert.equal(settled.filter((s) => s.status === "fulfilled").length, 1);
  assert.equal(settled.filter((s) => s.status === "rejected" && (s.reason as BudgetError).code === "over_cap").length, 4);
  assert.equal(await new Budget(home, { allowPaid: true, monthlyCapUsd: 1 }).spentThisMonth(), 0.6);
});

test("budget: settle replaces the reservation; unclear keeps it; release frees it", async () => {
  const b = new Budget(tmp("settle"), { allowPaid: true, monthlyCapUsd: 1 });
  const a = await b.reserve("claude", "m", 0.5);
  await b.settle(a, 0.02);
  assert.equal(await b.spentThisMonth(), 0.02);
  const u = await b.reserve("gemini", "m", 0.3);
  await b.settle(u, null);
  assert.equal(await b.spentThisMonth(), 0.32, "an unclear outcome keeps its worst case");
  const r = await b.reserve("openai", "m", 0.4);
  await b.release(r);
  assert.equal(await b.spentThisMonth(), 0.32);
});

test("budget: spend resets each month", async () => {
  const home = tmp("month");
  let now = new Date("2026-12-31T23:00:00Z");
  const b = new Budget(home, { allowPaid: true, monthlyCapUsd: 1 }, () => now);
  await b.settle(await b.reserve("claude", "m", 0.9), 0.9);
  await assert.rejects(b.reserve("claude", "m", 0.2));
  now = new Date("2027-01-01T01:00:00Z");
  await b.reserve("claude", "m", 0.2);
  assert.equal(await b.spentThisMonth(), 0.2);
});
