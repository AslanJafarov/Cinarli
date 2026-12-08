import { isMapPoint } from "./mapLocation.js";
import { distanceBetween, routeSource, validWalkingRoute } from "./walkingRoutes.js";

export async function requestWalkingRoute(origin, destination, fetcher = fetch) {
  if (!isMapPoint(origin) || !isMapPoint(destination)) throw new Error("Koordinatları yoxlayın.");
  if (distanceBetween(origin, destination) < 10) throw new Error("Eyni binadakı məkan üçün piyada marşrutu lazım deyil.");
  const url = new URL(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${origin.lng},${origin.lat};${destination.lng},${destination.lat}`);
  url.searchParams.set("overview", "full");
  url.searchParams.set("geometries", "geojson");
  const response = await fetcher(url, {
    headers: { "User-Agent": "CinarliPark-LocationEditor/1.0 (https://chinarlipark.az; occasional admin route updates)" },
    signal: AbortSignal.timeout(20000), cache: "no-store",
  });
  if (!response.ok) throw new Error("Marşrut xidməti hazırda cavab vermir. Daha sonra yenidən yoxlayın.");
  const result = await response.json();
  const candidate = result.code === "Ok" && result.routes?.[0];
  const route = {
    origin: { ...origin }, destination: { ...destination }, geometry: candidate?.geometry,
    distanceMeters: candidate?.distance, durationSeconds: candidate?.duration,
    source: routeSource, generatedAt: new Date().toISOString(),
  };
  if (!validWalkingRoute(route)) throw new Error("Bu nöqtələr arasında piyada marşrutu tapılmadı.");
  const [start, end] = [route.geometry.coordinates[0], route.geometry.coordinates.at(-1)];
  if (distanceBetween(origin, { lng: start[0], lat: start[1] }) > 200 ||
      distanceBetween(destination, { lng: end[0], lat: end[1] }) > 200) {
    throw new Error("Marşrut seçilən girişdən çox uzaqdır. Giriş nöqtəsini yoxlayın.");
  }
  return route;
}

// Only authenticated admin actions call this. Public page views use saved geometry.
// Honour the community routing service's one-request-per-second limit across actions.
const state = globalThis[Symbol.for("cinarli.walkingRouteQueue")] ??= { queue: Promise.resolve(), lastRequest: 0 };
export function planWalkingRoute(origin, destination) {
  const next = state.queue.then(async () => {
    const delay = state.lastRequest + 1100 - Date.now();
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    state.lastRequest = Date.now();
    return requestWalkingRoute(origin, destination);
  });
  state.queue = next.catch(() => {});
  return next;
}
