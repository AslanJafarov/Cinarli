import test from "node:test";
import assert from "node:assert/strict";
import { isMapPoint, locationEmbedUrl, walkingDirectionsUrl, pointAlongRoute } from "../src/lib/mapLocation.js";
import { createWalkingRouteLoader } from "../src/lib/googleWalkingRoutes.js";

const origin = { lat: 40.433144, lng: 49.8564689 };
const metro = { lat: 40.425962, lng: 49.842926 };

test("walking links use the saved entrance and destination, not address geocoding", () => {
  const url = new URL(walkingDirectionsUrl(origin, metro));
  assert.equal(url.origin, "https://www.google.com");
  assert.equal(url.searchParams.get("origin"), "40.433144,49.8564689");
  assert.equal(url.searchParams.get("destination"), "40.425962,49.842926");
  assert.equal(url.searchParams.get("travelmode"), "walking");
});

test("location fallback preserves the selected pin without displaying Google's directions estimate", () => {
  for (const locale of ["az", "ru", "en"]) {
    const url = new URL(locationEmbedUrl(origin, metro, locale));
    assert.equal(url.searchParams.get("q"), "40.425962,49.842926");
    assert.equal(url.searchParams.get("hl"), locale);
    assert.equal(url.searchParams.get("output"), "embed");
    assert.equal(url.searchParams.has("saddr"), false);
    assert.equal(url.searchParams.has("daddr"), false);
    assert.equal(url.searchParams.has("dirflg"), false);
  }
  assert.equal(new URL(locationEmbedUrl(origin, null, "az")).searchParams.get("q"), "40.433144,49.8564689");
});

test("invalid or incomplete coordinates cannot become a map destination", () => {
  assert.equal(isMapPoint(origin), true);
  for (const point of [null, {}, { lat: 91, lng: 49 }, { lat: 40, lng: 181 }, { lat: NaN, lng: 49 }, { lat: "40", lng: 49 }]) {
    assert.equal(isMapPoint(point), false);
    assert.equal(new URL(locationEmbedUrl(origin, point, "en")).searchParams.get("q"), "40.433144,49.8564689");
  }
});

test("route badge uses the distance midpoint rather than the middle vertex", () => {
  assert.deepEqual(pointAlongRoute([[0, 0], [1, 0], [10, 0]]), [5, 0]);
  assert.deepEqual(pointAlongRoute([[0, 0], [0, 0], [10, 0]]), [5, 0]);
  assert.deepEqual(pointAlongRoute([[0, 0], [10, 0]], 0), [0, 0]);
  assert.deepEqual(pointAlongRoute([[0, 0], [10, 0]], 1), [10, 0]);
  assert.equal(pointAlongRoute([]), null);
});

test("Google supplies a walking path and warnings without replacing saved places or time estimates", async () => {
  const place = { name: "Metro", location: metro, time: "12 dəq" };
  const before = structuredClone(place);
  let request;
  const load = createWalkingRouteLoader(async (value) => {
    request = value;
    return { routes: [{ path: [origin, metro], durationMillis: 21 * 60000, warnings: ["Check pedestrian access"] }] };
  });
  const route = await load(origin, place.location);
  assert.equal(request.travelMode, "WALKING");
  assert.deepEqual(request.origin, origin);
  assert.deepEqual(request.destination, metro);
  assert.deepEqual(route.coordinates, [[origin.lng, origin.lat], [metro.lng, metro.lat]]);
  assert.deepEqual(route.warnings, ["Check pedestrian access"]);
  assert.equal("durationMillis" in route, false);
  assert.equal("time" in route, false);
  assert.deepEqual(place, before);
});

test("concurrent requests share a path, and changing either endpoint fetches a new path", async () => {
  let calls = 0;
  const load = createWalkingRouteLoader(async ({ origin, destination }) => {
    calls++;
    return { routes: [{ path: [origin, destination] }] };
  });
  const [a, b] = await Promise.all([load(origin, metro), load(origin, metro)]);
  assert.equal(a, b);
  assert.equal(calls, 1);
  await load({ ...origin, lat: origin.lat + 0.001 }, metro);
  await load(origin, { ...metro, lng: metro.lng + 0.001 });
  assert.equal(calls, 3);
});

test("failed Google requests can be retried instead of caching an absent route", async () => {
  let calls = 0;
  const load = createWalkingRouteLoader(async () => {
    if (++calls === 1) throw new Error("Temporary quota error");
    return { routes: [{ path: [origin, metro] }] };
  });
  await assert.rejects(load(origin, metro), /Temporary quota/);
  assert.equal((await load(origin, metro)).coordinates.length, 2);
  assert.equal(calls, 2);
});

test("invalid pins make no Google requests; absent or corrupt paths do not become fake lines", async () => {
  let calls = 0;
  const load = createWalkingRouteLoader(async () => { calls++; return { routes: [] }; });
  await assert.rejects(load(origin, { lat: 91, lng: 49 }), /Invalid/);
  assert.equal(calls, 0);
  await assert.rejects(load(origin, metro), /No pedestrian route/);
  const malformed = createWalkingRouteLoader(async () => ({ routes: [{ path: [origin, { lat: NaN, lng: 49 }, metro] }] }));
  await assert.rejects(malformed(origin, metro), /No pedestrian route/);
});
