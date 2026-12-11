/**
 * AIM Antipodal Reciprocity (AAR-0.1): PROPOSED, not canon.
 *
 * Deterministic geometry only (GOV-14): the antipode of a coordinate, the
 * distance between exact antipodes, and the Sun's GEOMETRIC elevation at a
 * place and UTC instant. Nothing here says whether anyone is awake, working or
 * resting: solar state is calculable, activity state is not (AAR doctrine,
 * "Verification"). An exact antipode is a mathematical point and may be open
 * water; an inhabited partner is a separate, separately chosen node.
 *
 * Solar model: the NOAA general solar position approximation (fractional-year
 * declination and equation of time, spherical Earth, geometric horizon, no
 * atmospheric refraction, no terrain). It is a calculation aid, not an
 * observation.
 */

/** Mean Earth radius (IUGG), km. */
export const EARTH_RADIUS_KM = 6371.0088;

export interface Coordinate {
  /** Degrees north, -90..90. */
  latitude: number;
  /** Degrees east, -180..180. */
  longitude: number;
}

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export function isValidCoordinate(c: Coordinate): boolean {
  return (
    Number.isFinite(c.latitude) && Number.isFinite(c.longitude) &&
    c.latitude >= -90 && c.latitude <= 90 && c.longitude >= -180 && c.longitude <= 180
  );
}

function assertValid(c: Coordinate): void {
  if (!isValidCoordinate(c)) throw new RangeError(`invalid coordinate: ${c.latitude}, ${c.longitude}`);
}

/** Wrap any longitude into (-180, 180]. */
export function wrapLongitude(lon: number): number {
  if (!Number.isFinite(lon)) throw new RangeError("longitude must be finite");
  const w = ((((lon + 180) % 360) + 360) % 360) - 180;
  return w === -180 ? 180 : w;
}

/** A(phi, lambda) = (-phi, wrap(lambda + 180)). Applying it twice returns the original. */
export function antipode(c: Coordinate): Coordinate {
  assertValid(c);
  const lat = -c.latitude;
  return { latitude: lat === 0 ? 0 : lat, longitude: wrapLongitude(c.longitude + 180) };
}

/** Great-circle (haversine) distance in km on the mean-radius sphere. */
export function greatCircleKm(a: Coordinate, b: Coordinate): number {
  assertValid(a);
  assertValid(b);
  const dLat = (b.latitude - a.latitude) * RAD;
  const dLon = (b.longitude - a.longitude) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * RAD) * Math.cos(b.latitude * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Distance between ANY pair of exact antipodes: half the circumference, and the diameter. */
export const ANTIPODE_SURFACE_KM = Math.PI * EARTH_RADIUS_KM;
export const ANTIPODE_THROUGH_EARTH_KM = 2 * EARTH_RADIUS_KM;

/** True when b is the antipode of a, within a tolerance in degrees. */
export function isAntipodal(a: Coordinate, b: Coordinate, toleranceDeg = 1e-9): boolean {
  const e = antipode(a);
  const dLon = Math.abs(wrapLongitude(e.longitude - b.longitude));
  const atPole = Math.abs(a.latitude) === 90;
  return Math.abs(e.latitude - b.latitude) <= toleranceDeg && (atPole || dLon <= toleranceDeg);
}

// ---------------------------------------------------------------- solar geometry

/** Geometric elevation (degrees) from latitude, solar declination and hour angle, all in degrees. */
export function elevationFromGeometry(latitude: number, declination: number, hourAngle: number): number {
  const s = Math.sin(latitude * RAD) * Math.sin(declination * RAD) +
    Math.cos(latitude * RAD) * Math.cos(declination * RAD) * Math.cos(hourAngle * RAD);
  return Math.asin(Math.max(-1, Math.min(1, s))) * DEG;
}

/** Illustrative seasonal declinations for a simulator control (degrees). */
export const SEASON_DECLINATION = {
  marchEquinox: 0,
  juneSolstice: 23.44,
  septemberEquinox: 0,
  decemberSolstice: -23.44,
} as const;

function dayOfYearUtc(d: Date): number {
  const start = Date.UTC(d.getUTCFullYear(), 0, 1);
  return Math.floor((d.getTime() - start) / 86_400_000) + 1;
}

/** NOAA fractional year (radians). */
function fractionalYear(d: Date): number {
  const days = isLeap(d.getUTCFullYear()) ? 366 : 365;
  return ((2 * Math.PI) / days) * (dayOfYearUtc(d) - 1 + (d.getUTCHours() - 12) / 24 + d.getUTCMinutes() / 1440 + d.getUTCSeconds() / 86400);
}

function isLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

/** Solar declination in degrees at a UTC instant (NOAA approximation). */
export function solarDeclination(at: Date): number {
  const g = fractionalYear(at);
  const rad =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  return rad * DEG;
}

/** Equation of time in minutes at a UTC instant (NOAA approximation). */
export function equationOfTimeMinutes(at: Date): number {
  const g = fractionalYear(at);
  return 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
}

/**
 * Time kinds are kept apart on purpose: UTC is the input instant; local MEAN
 * solar time follows longitude only; local TRUE (apparent) solar time adds the
 * equation of time. Civil clock time depends on zone and daylight-saving rules
 * and is NOT computed here.
 */
export function localMeanSolarHours(longitude: number, at: Date): number {
  const utcHours = at.getUTCHours() + at.getUTCMinutes() / 60 + at.getUTCSeconds() / 3600;
  return (((utcHours + longitude / 15) % 24) + 24) % 24;
}

export function localTrueSolarHours(longitude: number, at: Date): number {
  return (((localMeanSolarHours(longitude, at) + equationOfTimeMinutes(at) / 60) % 24) + 24) % 24;
}

/** Hour angle in degrees (0 at local solar noon, +90 at 18:00 solar, -90 at 06:00). */
export function hourAngleDegrees(longitude: number, at: Date): number {
  return localTrueSolarHours(longitude, at) * 15 - 180;
}

/** Geometric solar elevation in degrees at a place and UTC instant. No refraction, no terrain. */
export function solarElevation(c: Coordinate, at: Date): number {
  assertValid(c);
  return elevationFromGeometry(c.latitude, solarDeclination(at), hourAngleDegrees(c.longitude, at));
}

export type SolarGeometryState = "sun_above_horizon" | "sun_below_horizon";

/** Geometry only. This is not an activity state. */
export function solarGeometryState(elevationDeg: number): SolarGeometryState {
  return elevationDeg > 0 ? "sun_above_horizon" : "sun_below_horizon";
}

// ---------------------------------------------------------------- pair record

export type SiteStatus = "unclassified" | "virtual_ocean" | "virtual_land" | "instrumented_station";

export interface AarPairRecord {
  schema_version: "AAR-0.1";
  pair_id: string;
  origin: { name: string; latitude: number; longitude: number; role: "origin" };
  antipode: { name: string; latitude: number; longitude: number; role: "exact_antipode"; site_status: SiteStatus };
  /** A separately chosen, real populated location. Never the exact antipode unless one truly exists there. */
  inhabited_partner: null | { name: string; latitude: number; longitude: number };
  observations: { timestamp_utc: string | null; solar_elevation_degrees: number | null; source: string | null };
  workflow: { approved_tasks: string[]; human_approval_required: true };
}

export function makePair(
  pairId: string,
  origin: { name: string } & Coordinate,
  antipodeName: string,
  siteStatus: SiteStatus = "unclassified",
): AarPairRecord {
  assertValid(origin);
  const a = antipode(origin);
  return {
    schema_version: "AAR-0.1",
    pair_id: pairId,
    origin: { name: origin.name, latitude: origin.latitude, longitude: origin.longitude, role: "origin" },
    antipode: { name: antipodeName, latitude: a.latitude, longitude: a.longitude, role: "exact_antipode", site_status: siteStatus },
    inhabited_partner: null,
    observations: { timestamp_utc: null, solar_elevation_degrees: null, source: null },
    workflow: { approved_tasks: [], human_approval_required: true },
  };
}

/** Problems with a pair record; empty means it passes. Never repairs anything. */
export function validatePair(r: AarPairRecord): string[] {
  const problems: string[] = [];
  if (r.schema_version !== "AAR-0.1") problems.push("schema_version must be AAR-0.1");
  if (!/^AAR-[A-Z0-9]+-\d{3}$/.test(r.pair_id)) problems.push("pair_id must look like AAR-DTLA-001");
  if (!isValidCoordinate(r.origin) || !isValidCoordinate(r.antipode)) problems.push("coordinates out of range");
  else if (!isAntipodal(r.origin, r.antipode)) problems.push("antipode is not the exact antipode of origin");
  if (r.workflow.human_approval_required !== true) problems.push("human approval must stay required");
  if (r.inhabited_partner && isValidCoordinate(r.inhabited_partner) && isAntipodal(r.origin, r.inhabited_partner, 0.05)) {
    // Allowed only if a real place is there; flag so a human confirms it rather than assuming.
    problems.push("inhabited_partner sits on the exact antipode: confirm a populated site exists there");
  }
  const o = r.observations;
  if ((o.solar_elevation_degrees !== null) && (o.timestamp_utc === null || o.source === null)) {
    problems.push("an observation needs a timestamp and a source");
  }
  return problems;
}
