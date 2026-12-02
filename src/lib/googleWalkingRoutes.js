import { isMapPoint } from "./mapLocation.js";

// Cache only in this map instance, never in persisted website content. The
// router supplies geometry and warnings; the project's editable time is separate.
export function createWalkingRouteLoader(computeRoutes) {
  const pendingRoutes = new Map();
  return async (origin, destination) => {
    if (!isMapPoint(origin) || !isMapPoint(destination)) throw new Error("Invalid walking-route endpoints");
    const key = `${origin.lat},${origin.lng}:${destination.lat},${destination.lng}`;
    const cached = pendingRoutes.get(key);
    if (cached && Date.now() - cached.createdAt < 120000) return cached.promise;
    const promise = (async () => {
      const result = await computeRoutes({
        origin: { lat: origin.lat, lng: origin.lng },
        destination: { lat: destination.lat, lng: destination.lng },
        travelMode: "WALKING", fields: ["path", "warnings"],
      });
      const route = result.routes?.[0];
      const coordinates = route?.path?.map((point) => [
        typeof point.lng === "function" ? point.lng() : point.lng,
        typeof point.lat === "function" ? point.lat() : point.lat,
      ]);
      if (!coordinates || coordinates.length < 2 || coordinates.some(([lng, lat]) => !isMapPoint({ lat, lng }))) {
        throw new Error("No pedestrian route returned");
      }
      return { coordinates, warnings: (route.warnings ?? []).filter((warning) => typeof warning === "string") };
    })();
    pendingRoutes.set(key, { promise, createdAt: Date.now() });
    if (pendingRoutes.size > 20) pendingRoutes.delete(pendingRoutes.keys().next().value);
    try {
      return await promise;
    } catch (error) {
      // Permission, quota and temporary network failures must remain retryable.
      if (pendingRoutes.get(key)?.promise === promise) pendingRoutes.delete(key);
      throw error;
    }
  };
}
