/**
 * A deliberately small JSON Schema checker (draft-07 subset) so the repo can
 * validate its own registry files with no new dependency. It throws on any
 * keyword it does not implement: an unsupported keyword must never pass
 * silently as "valid".
 */
const SUPPORTED = new Set([
  "$schema", "$id", "title", "description", "type", "enum", "const", "pattern", "required", "properties",
  "additionalProperties", "items", "minItems", "minLength", "minimum", "uniqueItems",
]);

type Schema = Record<string, unknown>;

function typeOf(v: unknown): string {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  if (typeof v === "number") return Number.isInteger(v) ? "integer" : "number";
  return typeof v;
}

function typeMatches(want: string, v: unknown): boolean {
  const got = typeOf(v);
  return want === got || (want === "number" && got === "integer");
}

export function validateJson(schema: Schema, value: unknown, path = "$"): string[] {
  for (const k of Object.keys(schema)) if (!SUPPORTED.has(k)) throw new Error(`unsupported schema keyword: ${k}`);
  const errs: string[] = [];
  if (schema.type !== undefined && !typeMatches(String(schema.type), value)) {
    return [`${path}: expected ${String(schema.type)}, got ${typeOf(value)}`];
  }
  if (schema.const !== undefined && value !== schema.const) errs.push(`${path}: must equal ${JSON.stringify(schema.const)}`);
  if (Array.isArray(schema.enum) && !schema.enum.includes(value)) errs.push(`${path}: ${JSON.stringify(value)} is not one of ${JSON.stringify(schema.enum)}`);
  if (typeof value === "string") {
    if (typeof schema.pattern === "string" && !new RegExp(schema.pattern).test(value)) errs.push(`${path}: does not match ${schema.pattern}`);
    if (typeof schema.minLength === "number" && value.length < schema.minLength) errs.push(`${path}: shorter than ${schema.minLength}`);
  }
  if (typeof value === "number" && typeof schema.minimum === "number" && value < schema.minimum) errs.push(`${path}: below ${schema.minimum}`);
  if (Array.isArray(value)) {
    if (typeof schema.minItems === "number" && value.length < schema.minItems) errs.push(`${path}: fewer than ${schema.minItems} items`);
    if (schema.uniqueItems === true && new Set(value.map((x) => JSON.stringify(x))).size !== value.length) errs.push(`${path}: items are not unique`);
    if (schema.items && typeof schema.items === "object") value.forEach((x, i) => errs.push(...validateJson(schema.items as Schema, x, `${path}[${i}]`)));
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const o = value as Record<string, unknown>;
    const props = (schema.properties ?? {}) as Record<string, Schema>;
    for (const r of (schema.required ?? []) as string[]) if (!(r in o)) errs.push(`${path}: missing ${r}`);
    for (const [k, v] of Object.entries(o)) {
      if (props[k]) errs.push(...validateJson(props[k], v, `${path}.${k}`));
      else if (schema.additionalProperties === false) errs.push(`${path}: unexpected ${k}`);
    }
  }
  return errs;
}
