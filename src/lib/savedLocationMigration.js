import { approvedMapPlaces, mapOrigin } from "../data/approvedMapLocations.js";
import { distanceBetween, savedWalkingRoute } from "./walkingRoutes.js";
import { migrateSavedContent } from "./store.js";

export const locationMigrationId = "2026-12-08-approved-map-locations-v1";
const legacy = {
  transit: { name: "Azadlıq prospekti metro stansiyası", location: {lat:40.425962,lng:49.842926} },
  school: { name: "244 nömrəli məktəb", location: {lat:40.429518,lng:49.853152} },
  supermarket: { name: "Araz Supermarket", location: {lat:40.4269246,lng:49.8495032} },
  park: { name: "Azadlıq prospekti parkı", location: {lat:40.435333,lng:49.843626} },
  clinic: { name: "Laçın Tibb Mərkəzi", location: {lat:40.4264963,lng:49.8501233} },
};
const dictionaries = {
  ru: { "Dərnəgül metrosu":"Станция метро «Дарнагюль»", "Heydər Əliyev Parkı":"Парк Гейдара Алиева", "Həyat Klinikası":"Клиника «Хаят»", "Binanın altında":"В здании комплекса" },
  en: { "Dərnəgül metrosu":"Darnagul metro station", "Heydər Əliyev Parkı":"Heydar Aliyev Park", "Həyat Klinikası":"Hayat Clinic", "Binanın altında":"In the building" },
};

// Reorder-safe, one-time update of only the reviewed location fields. Conflicts leave the saved file intact.
export function updateSavedLocations(data, translations = {}) {
  const updated = structuredClone(data);
  if (!updated.locationInfo) return { data: updated, translations: structuredClone(translations) };
  const info = updated.locationInfo;
  const conflicts = [];
  const knownOrigins = [mapOrigin, {lat:40.433144,lng:49.8564689}, {lat:40.4294708,lng:49.849738}];
  if (!knownOrigins.some((point) => distanceBetween(info.origin, point) <= 1)) conflicts.push("project entrance");
  info.origin = { ...mapOrigin };
  for (const approved of approvedMapPlaces) {
    const place = info.nearby.find((item) => item.key === approved.key);
    if (!place) continue; // An intentionally removed category is not resurrected.
    const before = legacy[place.key];
    if (![before.name, approved.name].includes(place.name) ||
        (distanceBetween(place.location, before.location) > 1 && distanceBetween(place.location, approved.location) > 1)) {
      conflicts.push(place.key); continue;
    }
    place.name = approved.name;
    place.location = { ...approved.location };
    if (approved.inBuilding) {
      place.inBuilding = true;
      place.time = approved.time;
      place.walkingRoute = null;
    } else if (!savedWalkingRoute(info.origin, place)) {
      place.walkingRoute = structuredClone(approved.walkingRoute);
    }
  }
  if (conflicts.length) throw new Error(`Location update needs review: ${conflicts.join(", ")}`);
  const terms = structuredClone(translations);
  for (const locale of ["ru", "en"]) terms[locale] = { ...terms[locale], ...dictionaries[locale] };
  return { data: updated, translations: terms };
}

export const applySavedLocationMigration = () => migrateSavedContent(locationMigrationId, updateSavedLocations);
