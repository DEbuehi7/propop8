/**
 * The canon register as plain registry records (GOV-32, GOV-36 first build).
 * Not hashed by the canon lock: this file only reads canon, it never changes it.
 *
 * The runtime lists below are tied to the TypeScript unions with exhaustive
 * Record checks, so adding a status, domain or impl value without updating the
 * list (and therefore the JSON schema test) is a compile error.
 */
import { CANON_REGISTER, CANON_VERSION } from "./index";
import type { CanonDomain, CanonEntry, CanonStatus, Impl } from "./register";

const STATUS_MAP: Record<CanonStatus, true> = { LOCKED: true, SPEC: true, PROPOSED: true, RESEARCH: true, CONCEPT: true, OPEN: true, CONFLICT: true };
const DOMAIN_MAP: Record<CanonDomain, true> = {
  GOVERNANCE: true, PROPOPS8: true, AIM_B5R: true, INFRA: true, EDO_PATTERN: true, TRIADIC: true, ROBOTICS: true, MOBILITY: true,
  LET: true, DANCE8: true, STUTTR: true, STATE8: true, PLATE8: true, VISUAL: true, PURE: true, WARDROBE: true, WORLD: true,
};
const IMPL_MAP: Record<Impl, true> = { built: true, partial: true, not_built: true, "n/a": true, unchecked: true };

export const CANON_STATUSES = Object.keys(STATUS_MAP) as CanonStatus[];
export const CANON_DOMAINS = Object.keys(DOMAIN_MAP) as CanonDomain[];
export const IMPL_VALUES = Object.keys(IMPL_MAP) as Impl[];

export type ChangeRequirement = "explicit_owner_approval" | "version_increment" | "regression_tests";

export interface RegistryRecord {
  registry: "AIM_CANON";
  schema_version: "1.0";
  canon_version: string;
  id: string;
  domain: CanonDomain;
  status: CanonStatus;
  impl: Impl;
  statement: string;
  sources: { study: string; page: number }[];
  where: string[];
  /** What a change to this record needs. Any change bumps the version and reruns the lock test; a LOCKED one also needs the owner. */
  changes_require: ChangeRequirement[];
}

export function changesRequire(status: CanonStatus): ChangeRequirement[] {
  return status === "LOCKED"
    ? ["explicit_owner_approval", "version_increment", "regression_tests"]
    : ["version_increment", "regression_tests"];
}

export function toRegistryRecord(e: CanonEntry): RegistryRecord {
  return {
    registry: "AIM_CANON",
    schema_version: "1.0",
    canon_version: CANON_VERSION,
    id: e.id,
    domain: e.domain,
    status: e.status,
    impl: e.impl,
    statement: e.statement,
    sources: e.sources.map((s) => ({ study: s.study, page: s.page })),
    where: e.where ? [...e.where] : [],
    changes_require: changesRequire(e.status),
  };
}

export function registryRecords(): RegistryRecord[] {
  return CANON_REGISTER.map(toRegistryRecord);
}
