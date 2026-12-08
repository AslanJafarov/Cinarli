export async function loadFreeMap(locale = "az", signal) {
  const [lib, response] = await Promise.all([import("maplibre-gl"), fetch("/maps/cinarli.json", { signal })]);
  if (!response.ok) throw new Error("Map style unavailable");
  const style = await response.json();
  for (const layer of style.layers) {
    if (layer.type === "symbol" && JSON.stringify(layer.layout?.["text-field"] ?? "").includes("name")) {
      layer.layout["text-field"] = ["coalesce", ["get", `name:${locale}`], ["get", "name"], ["get", "name:latin"]];
    }
  }
  lib.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());
  return { lib, style };
}
