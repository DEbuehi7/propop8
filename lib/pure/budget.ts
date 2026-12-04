// lib/pure/budget.ts
//
// The spending governor for paid AI calls. Defaults spend nothing:
//   PURE_ALLOW_PAID       must be exactly "true" for any paid call (default off)
//   PURE_MONTHLY_CAP_USD  monthly ceiling in US dollars (default 0)
//
// Every paid call reserves its WORST-CASE cost first, under a lock, so two
// runs at once cannot both pass the cap. After the call the reservation is
// settled with the reported usage. If the outcome is unclear (the request
// went out but no usage came back), the reservation stays in place. Nothing
// here retries, and nothing switches to another provider.
//
// The ledger is an append-only file, <home>/ledger.jsonl (default .pure/,
// gitignored). It holds providers, models and dollar amounts, never keys.

import { appendFile, mkdir, open, readFile, rm, stat } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";

export interface BudgetConfig {
  allowPaid: boolean;
  monthlyCapUsd: number;
}

export function budgetConfig(env: Record<string, string | undefined>): BudgetConfig {
  const cap = Number(env.PURE_MONTHLY_CAP_USD ?? "0");
  return { allowPaid: env.PURE_ALLOW_PAID === "true", monthlyCapUsd: Number.isFinite(cap) && cap > 0 ? cap : 0 };
}

export type LedgerEntry =
  | { kind: "reserve"; id: string; at: string; month: string; provider: string; model: string; usd: number }
  | { kind: "settle"; id: string; at: string; month: string; usd: number }
  | { kind: "release"; id: string; at: string; month: string };

export class BudgetError extends Error {
  constructor(public code: "paid_disabled" | "cap_zero" | "price_unknown" | "over_cap" | "lock_timeout", message: string) {
    super(message);
  }
}

export const monthOf = (d: Date) => d.toISOString().slice(0, 7);

export class Budget {
  readonly ledgerPath: string;
  readonly lockPath: string;
  constructor(readonly home: string, readonly config: BudgetConfig, private now: () => Date = () => new Date()) {
    this.ledgerPath = join(home, "ledger.jsonl");
    this.lockPath = join(home, "ledger.lock");
  }

  async entries(): Promise<LedgerEntry[]> {
    let text = "";
    try { text = await readFile(this.ledgerPath, "utf8"); } catch { return []; }
    return text.split("\n").filter(Boolean).map((l) => JSON.parse(l) as LedgerEntry);
  }

  /**
   * Committed spend this month: settled amounts, plus every reservation not
   * yet settled or released (counted at its worst case, so unclear calls
   * are never forgotten).
   */
  async spentThisMonth(): Promise<number> {
    const month = monthOf(this.now());
    const reserved = new Map<string, number>();
    const settled = new Map<string, number>();
    const released = new Set<string>();
    for (const e of await this.entries()) {
      if (e.month !== month) continue;
      if (e.kind === "reserve") reserved.set(e.id, e.usd);
      else if (e.kind === "settle") settled.set(e.id, e.usd);
      else released.add(e.id);
    }
    let total = 0;
    for (const [id, usd] of reserved) {
      if (released.has(id)) continue;
      total += settled.has(id) ? settled.get(id)! : usd;
    }
    return round(total);
  }

  /** Refuses unless paid calls are on, the price is known and the worst case fits under the cap. */
  async reserve(provider: string, model: string, worstUsd: number | null): Promise<string> {
    if (!this.config.allowPaid) throw new BudgetError("paid_disabled", "paid calls are off (set PURE_ALLOW_PAID=true to allow them)");
    if (this.config.monthlyCapUsd <= 0) throw new BudgetError("cap_zero", "the monthly cap is $0 (set PURE_MONTHLY_CAP_USD)");
    if (worstUsd === null || !Number.isFinite(worstUsd)) throw new BudgetError("price_unknown", `no verified price for ${provider} ${model}, so its cost cannot be capped`);
    return this.withLock(async () => {
      const spent = await this.spentThisMonth();
      if (spent + worstUsd > this.config.monthlyCapUsd + 1e-9) {
        throw new BudgetError("over_cap", `worst case $${worstUsd.toFixed(4)} on top of $${spent.toFixed(4)} spent would pass the $${this.config.monthlyCapUsd} cap`);
      }
      const id = randomUUID();
      await this.append({ kind: "reserve", id, at: this.now().toISOString(), month: monthOf(this.now()), provider, model, usd: round(worstUsd) });
      return id;
    });
  }

  /** Settles a reservation with the reported cost. null means unclear: the reservation stands. */
  async settle(id: string, actualUsd: number | null): Promise<void> {
    if (actualUsd === null) return;
    await this.withLock(() => this.append({ kind: "settle", id, at: this.now().toISOString(), month: monthOf(this.now()), usd: round(actualUsd) }));
  }

  /** The request never left (refused before sending): nothing was charged. */
  async release(id: string): Promise<void> {
    await this.withLock(() => this.append({ kind: "release", id, at: this.now().toISOString(), month: monthOf(this.now()) }));
  }

  private async append(e: LedgerEntry) {
    await mkdir(this.home, { recursive: true });
    await appendFile(this.ledgerPath, JSON.stringify(e) + "\n");
  }

  /** A lock file created exclusively; another run waits. A lock older than 60 s is treated as abandoned. */
  private async withLock<T>(fn: () => Promise<T>): Promise<T> {
    await mkdir(this.home, { recursive: true });
    const deadline = Date.now() + 10_000;
    for (;;) {
      try {
        const h = await open(this.lockPath, "wx");
        await h.close();
        break;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
        try {
          const s = await stat(this.lockPath);
          if (Date.now() - s.mtimeMs > 60_000) { await rm(this.lockPath, { force: true }); continue; }
        } catch { continue; }
        if (Date.now() > deadline) throw new BudgetError("lock_timeout", `the ledger is locked (${this.lockPath}); another run may be in progress`);
        await new Promise((r) => setTimeout(r, 25));
      }
    }
    try { return await fn(); } finally { await rm(this.lockPath, { force: true }); }
  }
}

const round = (n: number) => Math.round(n * 1e6) / 1e6;
