import test from "node:test";
import assert from "node:assert/strict";
import { isMapPoint, locationEmbedUrl, walkingDirectionsUrl, pointAlongRoute } from "../src/lib/mapLocation.js";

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
