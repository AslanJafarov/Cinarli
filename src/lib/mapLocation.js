export function isMapPoint(point) {
  return Boolean(point && Number.isFinite(point.lat) && Number.isFinite(point.lng) &&
    Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180);
}

export function walkingDirectionsUrl(origin, destination) {
  const url = new URL("https://www.google.com/maps/dir/");
  url.searchParams.set("api", "1");
  url.searchParams.set("origin", `${origin.lat},${origin.lng}`);
  url.searchParams.set("destination", `${destination.lat},${destination.lng}`);
  url.searchParams.set("travelmode", "walking");
  return url.toString();
}

export function pointAlongRoute(coordinates, fraction = 0.5) {
  if (!coordinates?.length) return null;
  const lengths = coordinates.slice(1).map(([lng, lat], index) => {
    const [previousLng, previousLat] = coordinates[index];
    return Math.hypot((lng - previousLng) * Math.cos(lat * Math.PI / 180), lat - previousLat);
  });
  let remaining = lengths.reduce((sum, length) => sum + length, 0) * Math.max(0, Math.min(1, fraction));
  for (let index = 0; index < lengths.length; index++) {
    if (remaining <= lengths[index] && lengths[index] > 0) {
      const ratio = remaining / lengths[index];
      return coordinates[index].map((value, axis) => value + (coordinates[index + 1][axis] - value) * ratio);
    }
    remaining -= lengths[index];
  }
  return coordinates.at(-1);
}

// The fallback is a location map, not Google's directions panel. It must not
// introduce a second travel-time figure next to the project's own estimate.
export function locationEmbedUrl(origin, destination, locale) {
  const target = isMapPoint(destination) ? destination : origin;
  const url = new URL("https://maps.google.com/maps");
  url.searchParams.set("q", `${target.lat},${target.lng}`);
  url.searchParams.set("z", "15");
  url.searchParams.set("hl", locale);
  url.searchParams.set("output", "embed");
  return url.toString();
}
