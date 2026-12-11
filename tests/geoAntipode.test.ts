/**
 * AIM Antipodal Reciprocity (proposed, AAR-0.1): the geometry is deterministic
 * (GOV-14). Coordinates are real places; no result here is an observation.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ANTIPODE_SURFACE_KM, ANTIPODE_THROUGH_EARTH_KM, SEASON_DECLINATION, antipode, elevationFromGeometry,
  greatCircleKm, isAntipodal, makePair, solarElevation, solarGeometryState, validatePair, wrapLongitude,
  type Coordinate,
} from "../lib/geo/antipode";

const DTLA: Coordinate = { latitude: 34.04825, longitude: -118.25301 };
const near = (a: number, b: number, tol: number, msg?: string) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b}`);

test("antipode: DTLA maps to the southern Indian Ocean point and back", () => {
  const a = antipode(DTLA);
  near(a.latitude, -34.04825, 1e-12);
  near(a.longitude, 61.74699, 1e-9);
  const back = antipode(a);
  near(back.latitude, DTLA.latitude, 1e-12);
  near(back.longitude, DTLA.longitude, 1e-9);
});

test("antipode: involution across a grid, including the date line, equator and poles", () => {
  for (let lat = -90; lat <= 90; lat += 15) {
    for (let lon = -180; lon <= 180; lon += 20) {
      const c = { latitude: lat, longitude: lon };
      const back = antipode(antipode(c));
      near(back.latitude, lat, 1e-12);
      near(Math.abs(wrapLongitude(back.longitude - lon)), 0, 1e-9, `lon ${lon}`);
      assert.ok(isAntipodal(c, antipode(c)));
    }
  }
  assert.deepEqual(antipode({ latitude: 0, longitude: 0 }), { latitude: 0, longitude: 180 });
});

test("antipode: invalid input throws instead of being repaired", () => {
  assert.throws(() => antipode({ latitude: 91, longitude: 0 }), RangeError);
  assert.throws(() => antipode({ latitude: 0, longitude: Number.NaN }), RangeError);
  assert.throws(() => wrapLongitude(Number.POSITIVE_INFINITY), RangeError);
});

test("distance: exact antipodes are half a circumference apart", () => {
  near(ANTIPODE_SURFACE_KM, 20015.1, 0.1);
  near(ANTIPODE_THROUGH_EARTH_KM, 12742.0, 0.1);
  near(greatCircleKm(DTLA, antipode(DTLA)), ANTIPODE_SURFACE_KM, 1e-6);
  near(greatCircleKm(DTLA, DTLA), 0, 1e-9);
});

test("solar: simulator values hold at the solstices and equinoxes", () => {
  const phi = DTLA.latitude;
  near(elevationFromGeometry(phi, SEASON_DECLINATION.decemberSolstice, 90), -12.87, 0.01);
  near(elevationFromGeometry(-phi, SEASON_DECLINATION.decemberSolstice, -90), 12.87, 0.01);
  near(elevationFromGeometry(phi, SEASON_DECLINATION.marchEquinox, 90), 0, 1e-9);
  near(elevationFromGeometry(phi, SEASON_DECLINATION.juneSolstice, 90), 12.87, 0.01);
});

test("solar: DTLA December solstice solar noon is near 90 - latitude - 23.44", () => {
  // Local solar noon at 118.253 W is about 19:53 UTC.
  const e = solarElevation(DTLA, new Date("2026-12-21T19:53:00Z"));
  near(e, 90 - 34.04825 - 23.44, 0.6);
});

test("solar: an exact antipode always has the opposite elevation at the same instant", () => {
  const places: Coordinate[] = [DTLA, { latitude: 6.5244, longitude: 3.3792 }, { latitude: -41.2865, longitude: 174.7762 }, { latitude: 0, longitude: 0 }];
  for (const p of places) {
    for (const iso of ["2026-03-20T00:00:00Z", "2026-06-21T07:30:00Z", "2026-09-23T15:45:00Z", "2026-12-21T22:10:00Z"]) {
      const t = new Date(iso);
      near(solarElevation(p, t), -solarElevation(antipode(p), t), 1e-9, `${p.latitude},${p.longitude} ${iso}`);
    }
  }
});

test("solar: geometry state names the Sun, never a person's activity", () => {
  assert.equal(solarGeometryState(12.9), "sun_above_horizon");
  assert.equal(solarGeometryState(-12.9), "sun_below_horizon");
  assert.equal(solarGeometryState(0), "sun_below_horizon");
});

test("pair record: DTLA is exact, unobserved, partnerless and needs human approval", () => {
  const r = makePair("AAR-DTLA-001", { name: "DTLA / Pershing Square", ...DTLA }, "Southern Indian Ocean", "virtual_ocean");
  assert.deepEqual(validatePair(r), []);
  assert.equal(r.inhabited_partner, null);
  assert.deepEqual(r.observations, { timestamp_utc: null, solar_elevation_degrees: null, source: null });
  assert.equal(r.workflow.human_approval_required, true);
  assert.equal(r.antipode.site_status, "virtual_ocean");
});

test("pair record: problems are reported, never repaired", () => {
  const r = makePair("AAR-DTLA-001", { name: "DTLA", ...DTLA }, "Ocean");
  assert.equal(r.antipode.site_status, "unclassified");
  const wrong = { ...r, antipode: { ...r.antipode, longitude: 62 } };
  assert.ok(validatePair(wrong).some((p) => p.includes("not the exact antipode")));
  const obs = { ...r, observations: { timestamp_utc: null, solar_elevation_degrees: 10, source: null } };
  assert.ok(validatePair(obs).some((p) => p.includes("timestamp and a source")));
  const onTop = { ...r, inhabited_partner: { name: "Boat", ...antipode(DTLA) } };
  assert.ok(validatePair(onTop).some((p) => p.includes("confirm a populated site")));
  assert.ok(validatePair({ ...r, pair_id: "dtla" }).some((p) => p.includes("pair_id")));
});
