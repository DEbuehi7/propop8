/**
 * Registry records and their JSON schema (GOV-32, first build of GOV-36).
 * The register stays in TypeScript and locked by hash; the JSON files are a
 * derived, version-controlled view so other tools (and humans) can read and
 * check it. These tests make the schema and the JSON unable to drift from code.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CANON_REGISTER, CANON_VERSION, checkGatesExpansion } from "../lib/canon";
import { CANON_DOMAINS, CANON_STATUSES, IMPL_VALUES, changesRequire, registryRecords, toRegistryRecord } from "../lib/canon/registryExport";
import { validateJson } from "../lib/canon/jsonSchemaLite";

const dir = join(__dirname, "..", "schemas", "canon");
const schema = JSON.parse(readFileSync(join(dir, "registry-record.schema.json"), "utf8")) as Record<string, any>;
const file = JSON.parse(readFileSync(join(dir, "registry.json"), "utf8")) as { registry: string; canon_version: string; count: number; records: unknown[] };

test("schema enums equal the TypeScript lists (status, domain, impl)", () => {
  assert.deepEqual(schema.properties.status.enum, CANON_STATUSES);
  assert.deepEqual(schema.properties.domain.enum, CANON_DOMAINS);
  assert.deepEqual(schema.properties.impl.enum, IMPL_VALUES);
  assert.ok(CANON_REGISTER.every((e) => CANON_DOMAINS.includes(e.domain) && CANON_STATUSES.includes(e.status) && IMPL_VALUES.includes(e.impl)));
});

test("every register entry exports to a record that passes the schema", () => {
  const bad = registryRecords().flatMap((r) => validateJson(schema, r).map((m) => `${r.id} ${m}`));
  assert.deepEqual(bad, []);
  assert.equal(new Set(registryRecords().map((r) => r.id)).size, CANON_REGISTER.length, "ids are unique");
});

test("the committed registry.json equals the current register (regenerate: npx tsx scripts/canon/exportRegistry.ts)", () => {
  assert.equal(file.registry, "AIM_CANON");
  assert.equal(file.canon_version, CANON_VERSION, "canon version moved: regenerate schemas/canon/registry.json");
  assert.equal(file.count, CANON_REGISTER.length);
  assert.deepEqual(file.records, JSON.parse(JSON.stringify(registryRecords())));
});

test("change requirements: LOCKED needs the owner; every status needs a version bump and the lock test", () => {
  for (const s of CANON_STATUSES) {
    const need = changesRequire(s);
    assert.ok(need.includes("version_increment") && need.includes("regression_tests"), s);
    assert.equal(need.includes("explicit_owner_approval"), s === "LOCKED", s);
  }
  const gates = toRegistryRecord(CANON_REGISTER.find((e) => e.id === "TRI-13")!);
  assert.equal(gates.status, "LOCKED");
  assert.deepEqual(gates.changes_require, ["explicit_owner_approval", "version_increment", "regression_tests"]);
});

test("the checker rejects what the schema forbids and refuses keywords it cannot check", () => {
  const good = registryRecords()[0];
  assert.deepEqual(validateJson(schema, good), []);
  const mut = (p: Record<string, unknown>) => validateJson(schema, { ...good, ...p });
  assert.ok(mut({ status: "APPROVED" }).length > 0);
  assert.ok(mut({ id: "gov-1" }).length > 0);
  assert.ok(mut({ canon_version: "1.19" }).length > 0);
  assert.ok(mut({ extra: 1 }).some((m) => m.includes("unexpected")));
  assert.ok(mut({ sources: [] }).length > 0);
  assert.ok(mut({ changes_require: ["version_increment"] }).length > 0);
  const { statement: _omit, ...missing } = good;
  assert.ok(validateJson(schema, missing).some((m) => m.includes("missing statement")));
  assert.throws(() => validateJson({ type: "string", format: "email" }, "x"), /unsupported schema keyword/);
});

test("the G.A.T.E.S. expansion in canon passes the expansion check; a wrong one fails", () => {
  const gates = CANON_REGISTER.find((e) => e.id === "TRI-13")!;
  assert.deepEqual(checkGatesExpansion(gates.statement), []);
  assert.equal(checkGatesExpansion("G.A.T.E.S. stands for Gates, Atlas, Triads, Edo, Systems").length, 1);
});
