/**
 * The admin launchpad shows the Dance8 Studio tile only where the studio opens:
 * `next dev` with DANCE8_STUDIO=local. On the live site the tile is absent.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchpadTiles } from "../components/admin/launchpadTiles";

const hasDance8 = (env: Record<string, string | undefined>) =>
  launchpadTiles(env).some((t) => t.href === "/admin/dance8");

test("Dance8 tile appears locally when the studio is enabled", () => {
  assert.equal(hasDance8({ NODE_ENV: "development", DANCE8_STUDIO: "local" }), true);
});

test("Dance8 tile is hidden in production and when the studio flag is off", () => {
  assert.equal(hasDance8({ NODE_ENV: "production", DANCE8_STUDIO: "local" }), false);
  assert.equal(hasDance8({ NODE_ENV: "development" }), false);
  assert.equal(hasDance8({}), false);
});

test("every other tile is unaffected", () => {
  const off = launchpadTiles({ NODE_ENV: "production" }).map((t) => t.href);
  const on = launchpadTiles({ NODE_ENV: "development", DANCE8_STUDIO: "local" }).map((t) => t.href);
  assert.deepEqual(on.filter((h) => h !== "/admin/dance8"), off);
  assert.equal(on.length, off.length + 1);
});
