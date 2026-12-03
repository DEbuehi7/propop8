/**
 * Pure AI v1: a plain request in, a checked song spec out.
 *
 *   npm run pure -- status
 *   npm run pure -- prompt "EDO EDO BOY and the Trio in Lagos, 1935" --artist edo [--ensemble trio] [--embodiment humanoid] [--ref "Fela Kuti"] [--name lagos-1935]
 *   npm run pure -- import reply.json [--request .pure/prompts/lagos-1935.request.json]
 *   npm run pure -- spec "..." --provider claude|openai|gemini [--model <id>] [same flags as prompt]
 *   npm run pure -- export .pure/specs/<record>.json --to suno|dance8 [--out <file>]
 *
 * prompt + import is the MANUAL BRIDGE: paste the prompt into your ChatGPT,
 * Claude or Gemini subscription app (no API cost), save the reply to a file
 * and import it. A pasted reply goes through exactly the same checks as an
 * API reply.
 *
 * spec makes ONE paid API call, and only when PURE_ALLOW_PAID=true, the
 * provider's key is set, its price is known and the worst case fits under
 * PURE_MONTHLY_CAP_USD (default 0). Keys are read by name and never printed.
 *
 * Everything is written under PURE_HOME (default ./.pure, gitignored).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, join, relative, resolve } from "node:path";
import { Budget, BudgetError, budgetConfig } from "../../lib/pure/budget";
import { buildPrompt, requestHash, saveRecord, validateReply, type RequestContext, type SpecRecord } from "../../lib/pure/engine";
import { toDance8, toSuno } from "../../lib/pure/export";
import { liveSpec } from "../../lib/pure/live";
import { PROVIDERS, PROVIDER_NAMES, ProviderError, priceFor, type ProviderName } from "../../lib/pure/providers";
import { findEmbodiment, loadBlockedNames, loadRegistry, openTodos } from "../../lib/pure/registry";
import { FAMILY_IDS, type FamilyId } from "../../lib/pure/spec";

const argv = process.argv.slice(2);
const VALUE_FLAGS = ["artist", "ensemble", "embodiment", "ref", "name", "request", "provider", "model", "to", "out"];
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const flags = (name: string): string[] => argv.flatMap((a, i) => (a === `--${name}` && argv[i + 1] ? [argv[i + 1]] : []));
const positional = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1].startsWith("--") && VALUE_FLAGS.includes(argv[i - 1].slice(2))));
const expand = (p: string) => resolve(p.replace(/^~(?=$|\/)/, homedir()));
const [cmd, ...rest] = positional;

const HOME = expand(process.env.PURE_HOME ?? ".pure");
const usage = `Pure AI v1
  status
  prompt "<request>" --artist ${FAMILY_IDS.join("|")} [--ensemble <name>] [--embodiment <id>] [--ref "<real artist>"]... [--name <slug>]
  import <reply.json> [--request <name>.request.json]
  spec "<request>" --provider ${PROVIDER_NAMES.join("|")} [--model <id>] [same flags as prompt]
  export <record.json> --to suno|dance8 [--out <file>]`;

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "request";
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-");

function contextFromFlags(request: string | undefined): RequestContext {
  if (!request) throw new Error(`give the request in quotes\n${usage}`);
  const artist = flag("artist") ?? "edo";
  if (!(FAMILY_IDS as readonly string[]).includes(artist)) throw new Error(`--artist must be one of ${FAMILY_IDS.join(", ")}`);
  const fam = artist as FamilyId;
  const asked = flag("embodiment") ?? (fam === "teho" ? "human" : "humanoid");
  const emb = findEmbodiment(loadRegistry(), asked);
  if (!emb) throw new Error(`unknown embodiment "${asked}"`);
  return {
    request,
    family: fam,
    ensemble: flag("ensemble") ?? (fam === "edo" ? "trio" : "solo"),
    embodiment: emb.id,
    references: flags("ref"),
  };
}

function summary(rec: SpecRecord, path: string): string {
  const lines = [`evidence: ${rec.evidence}`, `saved: ${path}`];
  for (const e of rec.errors) lines.push(`  error: ${e}`);
  for (const c of rec.checks) lines.push(`  ${c.pass ? "PASS" : "FAIL"} ${c.check} (${c.codes.join(", ")})${c.detail.map((d) => `\n      ${d}`).join("")}`);
  for (const n of rec.notes) lines.push(`  note: ${n}`);
  return lines.join("\n");
}

async function status() {
  const cfg = budgetConfig(process.env);
  const budget = new Budget(HOME, cfg);
  const reg = loadRegistry();
  console.log(`Pure AI v1 (home ${HOME})`);
  console.log(`paid calls: ${cfg.allowPaid ? "ON" : "off"} · monthly cap: $${cfg.monthlyCapUsd} · committed this month: $${(await budget.spentThisMonth()).toFixed(4)}`);
  for (const name of PROVIDER_NAMES) {
    const p = PROVIDERS[name];
    const price = priceFor(p, p.defaultModel);
    console.log(`  ${name.padEnd(6)} key ${p.keyEnv}: ${process.env[p.keyEnv] ? "set" : "not set"} · default ${p.defaultModel} · price ${price ? `$${price.input}/$${price.output} per 1M` : "unknown (paid calls refused)"}`);
  }
  console.log(`artists: ${reg.families.map((f) => `${f.name} (${Object.keys(f.ensembles).join("/")})`).join(", ")}`);
  const todos = openTodos(reg);
  if (todos.length) console.log(`waiting for Daniel: ${todos.join("; ")}`);
}

async function prompt() {
  const ctx = contextFromFlags(rest[0]);
  const { system, user } = buildPrompt(ctx, loadRegistry());
  const name = flag("name") ?? slug(ctx.request);
  const dir = flag("out") ? expand(flag("out")!) : join(HOME, "prompts");
  await mkdir(dir, { recursive: true });
  const promptPath = join(dir, `${name}.prompt.md`);
  const ctxPath = join(dir, `${name}.request.json`);
  await writeFile(promptPath, [
    `# Pure AI prompt: ${name}`, "",
    "Paste everything below the line into ChatGPT, Claude or Gemini. Save the JSON reply to a file, then run:", "",
    `    npm run pure -- import <reply.json> --request ${relative(process.cwd(), ctxPath)}`, "",
    "---", "", system, "", user, "",
  ].join("\n"));
  await writeFile(ctxPath, JSON.stringify({ ...ctx, requestHash: requestHash(ctx) }, null, 2) + "\n");
  console.log(`prompt:  ${promptPath}\nrequest: ${ctxPath}`);
}

async function importReply() {
  const file = rest[0];
  if (!file) throw new Error(usage);
  const text = await readFile(expand(file), "utf8");
  let ctx: RequestContext | null = null;
  if (flag("request")) {
    const c = JSON.parse(await readFile(expand(flag("request")!), "utf8")) as RequestContext;
    ctx = { request: c.request, family: c.family, ensemble: c.ensemble, embodiment: c.embodiment, references: c.references ?? [] };
  }
  const rec = validateReply(text, ctx, loadRegistry(), loadBlockedNames(), { kind: "manual", file: basename(file) });
  const path = await saveRecord(HOME, rec, `manual-${rec.provenance.requestHash.slice(0, 12)}-${stamp()}`);
  console.log(summary(rec, path));
  if (!ctx) console.log("  note: no --request file given, so the request was taken from the reply itself (unverified).");
  if (rec.evidence !== "canonical") process.exitCode = 1;
}

async function spec() {
  const ctx = contextFromFlags(rest[0]);
  const name = flag("provider") as ProviderName | undefined;
  if (!name || !PROVIDER_NAMES.includes(name)) throw new Error(`--provider must be one of ${PROVIDER_NAMES.join(", ")}`);
  const provider = PROVIDERS[name];
  const budget = new Budget(HOME, budgetConfig(process.env));
  const out = await liveSpec({
    ctx, provider, model: flag("model"), key: process.env[provider.keyEnv], fetch: (u, i) => fetch(u, i),
    budget, home: HOME, reg: loadRegistry(), blocked: loadBlockedNames(),
  });
  if (out.reused) console.log("reused an identical validated spec; nothing was paid");
  console.log(summary(out.record, out.path));
  console.log(`committed this month: $${(await budget.spentThisMonth()).toFixed(4)}`);
  if (out.record.evidence !== "canonical") process.exitCode = 1;
}

async function exportRecord() {
  const file = rest[0];
  const to = flag("to");
  if (!file || (to !== "suno" && to !== "dance8")) throw new Error(usage);
  const rec = JSON.parse(await readFile(expand(file), "utf8")) as SpecRecord;
  const body = to === "suno" ? toSuno(rec) : JSON.stringify(toDance8(rec), null, 2) + "\n";
  if (flag("out")) {
    await writeFile(expand(flag("out")!), body);
    console.log(`written: ${expand(flag("out")!)}`);
  } else console.log(body);
}

const commands: Record<string, () => Promise<void>> = { status, prompt, import: importReply, spec, export: exportRecord };

(async () => {
  const run = commands[cmd ?? ""];
  if (!run) { console.log(usage); process.exitCode = cmd ? 1 : 0; return; }
  try {
    await run();
  } catch (e) {
    const err = e as Error;
    const code = e instanceof BudgetError ? ` [${e.code}]` : e instanceof ProviderError && e.sent ? " [sent: the reservation stays until reconciled]" : "";
    console.error(`pure: ${err.message}${code}`);
    process.exitCode = 1;
  }
})();
