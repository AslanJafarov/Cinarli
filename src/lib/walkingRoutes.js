import { isMapPoint } from "./mapLocation.js";

export const routeSource = "FOSSGIS / OSRM";
export const routeAttribution = 'Routes: FOSSGIS / OSRM · <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">Fix the map</a>';

export function distanceBetween(a, b) {
  if (!isMapPoint(a) || !isMapPoint(b)) return Infinity;
  const rad = Math.PI / 180;
  const sin = Math.sin((b.lat - a.lat) * rad / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(sin), Math.sqrt(Math.max(0, 1 - sin)));
}

export function validWalkingRoute(route) {
  const coordinates = route?.geometry?.coordinates;
  return Boolean(isMapPoint(route?.origin) && isMapPoint(route?.destination) &&
    route.geometry?.type === "LineString" && Array.isArray(coordinates) &&
    coordinates.length >= 2 && coordinates.length <= 5000 &&
    coordinates.every((point) => Array.isArray(point) && point.length === 2 && isMapPoint({ lng: point[0], lat: point[1] })) &&
    coordinates.some((point) => point[0] !== coordinates[0][0] || point[1] !== coordinates[0][1]) &&
    Number.isFinite(route.distanceMeters) && route.distanceMeters > 0 && route.distanceMeters <= 100000 &&
    Number.isFinite(route.durationSeconds) && route.durationSeconds >= 0 &&
    typeof route.generatedAt === "string" && Number.isFinite(Date.parse(route.generatedAt)) &&
    route.source === routeSource &&
    distanceBetween(route.origin, {lng:coordinates[0][0],lat:coordinates[0][1]}) <= 200 &&
    distanceBetween(route.destination, {lng:coordinates.at(-1)[0],lat:coordinates.at(-1)[1]}) <= 200);
}

// Never draw a saved route for a different entrance after an admin/import changes a pin.
export function savedWalkingRoute(origin, place) {
  const route = place?.walkingRoute;
  if (place?.inBuilding || !validWalkingRoute(route) ||
    distanceBetween(origin, route.origin) > 1 || distanceBetween(place.location, route.destination) > 1) return null;
  return route;
}

export function moveLocationPoint(value, key, point) {
  if (!isMapPoint(point)) return value;
  const previous = key === "origin" ? value.origin : value.nearby.find((place) => place.key === key)?.location;
  if (previous?.lat === point.lat && previous?.lng === point.lng) return value;
  if (key === "origin") return {
    ...value, origin: point,
    nearby: value.nearby.map((place) => ({ ...place, ...(place.inBuilding ? { location: point } : {}), walkingRoute: null })),
  };
  return { ...value, nearby: value.nearby.map((place) => place.key === key ? { ...place, location: point, walkingRoute: null } : place) };
}
