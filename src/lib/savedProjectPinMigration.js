import { approvedMapPlaces, mapOrigin } from "../data/approvedMapLocations.js";
import { migrateSavedContent } from "./store.js";
import { distanceBetween, savedWalkingRoute } from "./walkingRoutes.js";

export const projectPinMigrationId = "2026-12-08-project-pin-v2";
export const previousProjectPin = { lat: 40.433144, lng: 49.8564689 };
const matches = (point, expected) => distanceBetween(point, expected) <= 1;

// Correct the previously approved pin once, without replacing later admin edits.
export function updateSavedProjectPin(data, translations = {}) {
  const updated = structuredClone(data);
  const info = updated.locationInfo;
  if (!info) return { data: updated, translations: structuredClone(translations) };
  if (!matches(info.origin, previousProjectPin) && !matches(info.origin, mapOrigin)) {
    throw new Error("Project pin update needs review: project entrance");
  }
  const conflicts = [];
  info.origin = { ...mapOrigin };
  for (const place of info.nearby) {
    if (place.inBuilding) {
      if (!matches(place.location, previousProjectPin) && !matches(place.location, mapOrigin)) conflicts.push(place.key);
      place.location = { ...mapOrigin };
      place.walkingRoute = null;
    } else if (!savedWalkingRoute(mapOrigin, place)) {
      const approved = approvedMapPlaces.find((item) => item.key === place.key && !item.inBuilding && matches(place.location, item.location));
      if (!approved) conflicts.push(place.key);
      else place.walkingRoute = structuredClone(approved.walkingRoute);
    }
  }
  if (conflicts.length) throw new Error(`Project pin update needs review: ${conflicts.join(", ")}`);
  return { data: updated, translations: structuredClone(translations) };
}

export const applySavedProjectPinMigration = () => migrateSavedContent(projectPinMigrationId, updateSavedProjectPin);
