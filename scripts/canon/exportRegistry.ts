/**
 * Writes schemas/canon/registry.json from the TypeScript register.
 *   npx tsx scripts/canon/exportRegistry.ts
 * Run it after any canon change (tests/registryExport.test.ts fails until you do).
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { CANON_VERSION } from "../../lib/canon";
import { registryRecords } from "../../lib/canon/registryExport";

const records = registryRecords();
const path = join(__dirname, "..", "..", "schemas", "canon", "registry.json");
writeFileSync(path, JSON.stringify({ registry: "AIM_CANON", canon_version: CANON_VERSION, count: records.length, records }, null, 1) + "\n");
console.log(`wrote ${records.length} records for canon ${CANON_VERSION}`);
