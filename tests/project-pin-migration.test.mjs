import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import * as defaults from "../src/data/mock.js";
import { mapOrigin } from "../src/data/approvedMapLocations.js";
import { savedWalkingRoute } from "../src/lib/walkingRoutes.js";

test("project pin correction backs up v1 saves, replaces old routes, and preserves estimates and later edits", async (t) => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "cinarli-project-pin-test-"));
  process.env.DATA_DIR = directory;
  const { applySavedProjectPinMigration, updateSavedProjectPin, previousProjectPin, projectPinMigrationId } = await import("../src/lib/savedProjectPinMigration.js");
  const { locationMigrationId } = await import("../src/lib/savedLocationMigration.js");
  const { readStore, saveData } = await import("../src/lib/store.js");
  t.after(async () => {
    assert.ok(path.resolve(directory).startsWith(path.resolve(os.tmpdir()) + path.sep));
    assert.ok(path.basename(directory).startsWith("cinarli-project-pin-test-"));
    await fs.rm(directory, { recursive: true, force: true });
  });
  assert.equal((await applySavedProjectPinMigration()).status, "no-saved-content");
  const data = structuredClone({ ...defaults });
  data.locationInfo.origin = { ...previousProjectPin };
  for (const place of data.locationInfo.nearby) {
    if (place.inBuilding) place.location = { ...previousProjectPin };
    else place.walkingRoute = {
      ...place.walkingRoute, origin: { ...previousProjectPin },
      geometry: { type: "LineString", coordinates: [[previousProjectPin.lng, previousProjectPin.lat], [place.location.lng, place.location.lat]] },
    };
  }
  data.locationInfo.nearby.reverse();
  data.locationInfo.nearby.find((place) => place.key === "transit").time = "Custom estimate";
  data.locationInfo.nearby.find((place) => place.key === "clinic").name = "Keep admin label";
  const translations = { en: { Custom: "Keep translation" } };
  const original = JSON.stringify({ mode: "production", data, translations, revision: 8, appliedMigrations: [locationMigrationId], customMetadata: "preserved" });
  const file = path.join(directory, "site.json");
  const conflict = structuredClone(data);
  conflict.locationInfo.nearby[0].location.lat += 0.01;
  const conflictBytes = JSON.stringify({ mode: "production", data: conflict, translations, revision: 8 });
  await fs.writeFile(file, conflictBytes);
  await assert.rejects(applySavedProjectPinMigration(), /needs review/);
  assert.equal(await fs.readFile(file, "utf8"), conflictBytes);
  await assert.rejects(fs.stat(path.join(directory, "backups")), { code: "ENOENT" });
  conflict.locationInfo.origin = { lat: 40.44, lng: 49.87 };
  assert.throws(() => updateSavedProjectPin(conflict), /project entrance/);
  await fs.writeFile(file, original);
  await fs.writeFile(path.join(directory, "leads.json"), '[{"id":"preserve-lead"}]');
  const result = await applySavedProjectPinMigration();
  assert.equal(result.status, "applied");
  assert.equal(result.revision, 9);
  assert.equal(await fs.readFile(result.backupFile, "utf8"), original);
  const saved = readStore({ strict: true });
  assert.deepEqual(saved.appliedMigrations, [locationMigrationId, projectPinMigrationId]);
  assert.equal(JSON.parse(await fs.readFile(file, "utf8")).customMetadata, "preserved");
  assert.deepEqual(saved.data.locationInfo.origin, mapOrigin);
  for (const place of saved.data.locationInfo.nearby) {
    const before = data.locationInfo.nearby.find((item) => item.key === place.key);
    assert.equal(place.time, before.time);
    assert.equal(place.name, before.name);
    if (place.inBuilding) assert.deepEqual(place.location, mapOrigin);
    else {
      assert.deepEqual(place.location, before.location);
      assert.ok(savedWalkingRoute(mapOrigin, place));
      assert.notDeepEqual(place.walkingRoute.geometry, before.walkingRoute.geometry);
    }
  }
  for (const [key, value] of Object.entries(data)) if (key !== "locationInfo") assert.deepEqual(saved.data[key], value);
  assert.deepEqual(saved.translations, translations);
  assert.equal(await fs.readFile(path.join(directory, "leads.json"), "utf8"), '[{"id":"preserve-lead"}]');
  const edit = structuredClone(saved.data);
  edit.locationInfo.nearby.find((place) => place.key === "clinic").time = "Later estimate";
  await saveData(edit, saved.translations, 9);
  assert.equal((await applySavedProjectPinMigration()).status, "already-applied");
  assert.equal(readStore({ strict: true }).data.locationInfo.nearby.find((place) => place.key === "clinic").time, "Later estimate");
});
