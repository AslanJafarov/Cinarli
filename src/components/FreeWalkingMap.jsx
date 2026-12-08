"use client";

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { loadFreeMap } from "../lib/freeMap";
import { mapIconElement } from "../lib/mapIcons";
import { isMapPoint, pointAlongRoute } from "../lib/mapLocation";
import { routeAttribution, savedWalkingRoute } from "../lib/walkingRoutes";
import styles from "./NearbyMap.module.css";

const empty = { type: "FeatureCollection", features: [] };
const pair = ({ lat, lng }) => [lng, lat];
function pin(icon, text, className) {
  const button = document.createElement("button"); button.type = "button";
  button.className = `${styles.pin} ${className}`; button.setAttribute("aria-label", text);
  const bubble = document.createElement("span"); bubble.className = styles.pinIcon; bubble.append(mapIconElement(icon));
  const label = document.createElement("span"); label.textContent = text; button.append(bubble, label);
  return button;
}

export default function FreeWalkingMap({ origin, active, places, locale, mapTitle, labels, threeD, onSelect, onError }) {
  const container = useRef(null);
  const [api, setApi] = useState(null);
  const lat = origin?.lat, lng = origin?.lng;
  useEffect(() => {
    let cancelled = false, instance, started = false, timer;
    const controller = new AbortController();
    const start = async () => {
      if (started || cancelled) return;
      started = true;
      try {
        const { lib, style } = await loadFreeMap(locale, controller.signal);
        if (cancelled) return;
        instance = new lib.Map({
          container: container.current, style, center: [lng, lat], zoom: 16,
          pitch: 49, bearing: -18, maxPitch: 65, attributionControl: false,
          cooperativeGestures: true, canvasContextAttributes: { antialias: true },
          locale: {
            "NavigationControl.ZoomIn": labels.zoomIn, "NavigationControl.ZoomOut": labels.zoomOut,
            "NavigationControl.ResetBearing": labels.resetBearing,
            "CooperativeGesturesHandler.WindowsHelpText": labels.scrollHelp,
            "CooperativeGesturesHandler.MacHelpText": labels.scrollHelpMac,
            "CooperativeGesturesHandler.MobileHelpText": labels.touchHelp,
            "AttributionControl.ToggleAttribution": labels.attribution,
          },
        });
        instance.addControl(new lib.NavigationControl({ visualizePitch: true }), "top-right");
        instance.addControl(new lib.AttributionControl({ compact: true, customAttribution: routeAttribution }), "bottom-right");
        timer = setTimeout(() => { if (!cancelled && !instance.isStyleLoaded()) onError(); }, 20000);
        instance.on("webglcontextlost", onError);
        instance.once("load", () => {
          clearTimeout(timer);
          if (cancelled) return;
          instance.addSource("walking-route", { type: "geojson", data: empty });
          instance.addSource("walking-access", { type: "geojson", data: empty });
          instance.addLayer({ id: "walking-access", type: "line", source: "walking-access", paint: { "line-color": "#72916b", "line-width": 2, "line-dasharray": [2, 2] } });
          instance.addLayer({ id: "walking-halo", type: "line", source: "walking-route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#fffefa", "line-width": 10 } });
          instance.addLayer({ id: "walking-line", type: "line", source: "walking-route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#2870dd", "line-width": 5 } });
          setApi({ map: instance, lib }); container.current.dataset.mapLoaded = "true";
        });
      } catch { if (!cancelled) onError(); }
    };
    const visibility = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { visibility.disconnect(); void start(); }
    }, { rootMargin: "300px" });
    visibility.observe(container.current);
    return () => { cancelled = true; clearTimeout(timer); controller.abort(); visibility.disconnect(); instance?.remove(); };
  }, [lat, lng, locale, labels, onError]);

  useEffect(() => {
    if (!api) return;
    const { map, lib } = api;
    const markers = [];
    const route = savedWalkingRoute(origin, active), coordinates = route?.geometry.coordinates;
    map.getSource("walking-route").setData(route ? { type: "Feature", properties: {}, geometry: route.geometry } : empty);
    map.getSource("walking-access").setData(coordinates ? { type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: [[pair(origin), coordinates[0]], [coordinates.at(-1), pair(active.location)]] } } : empty);
    map.setLayoutProperty("building-3d", "visibility", threeD ? "visible" : "none");
    const project = pin("project", "ÇİNARLI PARK", styles.projectPin); project.addEventListener("click", () => onSelect(null));
    markers.push(new lib.Marker({ element: project, anchor: "bottom", offset: [0, -7] }).setLngLat(pair(origin)).addTo(map));
    const visible = active ? [active] : places;
    for (const place of visible.filter((place) => !place.inBuilding && isMapPoint(place.location))) {
      const element = pin(place.key, active ? place.name ?? place.label : place.label, active ? styles.activePin : "");
      element.addEventListener("click", () => onSelect(place.key));
      markers.push(new lib.Marker({ element, anchor: "bottom" }).setLngLat(pair(place.location)).addTo(map));
    }
    if (active && (coordinates || active.inBuilding)) {
      const badge = document.createElement("div"); badge.className = styles.timeBadge; badge.dataset.routeTime = active.time;
      badge.title = active.inBuilding ? labels.inBuilding : labels.projectEstimate;
      badge.setAttribute("aria-label", `${active.time} · ${badge.title}`);
      badge.append(mapIconElement(active.inBuilding ? "supermarket" : "walk"));
      const text = document.createElement("span"); text.textContent = active.time; badge.append(text);
      markers.push(new lib.Marker({ element: badge, anchor: "bottom", offset: [0, active.inBuilding ? -70 : -10] }).setLngLat(coordinates ? pointAlongRoute(coordinates) : pair(origin)).addTo(map));
    }
    const fit = () => {
      const mobile = container.current.clientWidth < 600;
      const pitch = threeD ? (mobile ? 43 : 49) : 0, bearing = threeD ? -18 : 0;
      if (!active || active.inBuilding) {
        map.jumpTo({ center: active?.inBuilding ? pair(origin) : [origin.lng - 0.0025, origin.lat - 0.0011], zoom: active?.inBuilding ? 16.8 : mobile ? 15.8 : 16.25, pitch, bearing });
      } else {
        const bounds = new lib.LngLatBounds(pair(origin), pair(origin));
        (coordinates ?? [pair(active.location)]).forEach((point) => bounds.extend(point)); bounds.extend(pair(active.location));
        map.fitBounds(bounds, { pitch, bearing, maxZoom: 17, duration: 0,
          padding: mobile ? { top: 115, right: 48, bottom: 115, left: 45 } : { top: 110, right: 190, bottom: 140, left: 170 } });
        map.setPadding({ top: 0, right: 0, bottom: 0, left: 0 });
      }
    };
    fit();
    const resize = new ResizeObserver(() => map.resize()); resize.observe(container.current); map.on("resize", fit);
    container.current.dataset.selectedRoute = active?.key ?? "overview";
    container.current.dataset.routeVertices = String(coordinates?.length ?? 0);
    return () => { resize.disconnect(); map.off("resize", fit); markers.forEach((marker) => marker.remove()); };
  }, [api, origin, active, places, labels, threeD, onSelect]);
  return <div ref={container} className={styles.map} role="region" aria-label={mapTitle} />;
}
