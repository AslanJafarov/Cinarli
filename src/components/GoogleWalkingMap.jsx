"use client";

import { useEffect, useRef, useState } from "react";
import { GOOGLE_MAPS_AUTH_ERROR, loadGoogleMaps } from "../lib/googleMapsLoader";
import { createWalkingRouteLoader } from "../lib/googleWalkingRoutes";
import { isMapPoint, pointAlongRoute } from "../lib/mapLocation";
import styles from "./GoogleWalkingMap.module.css";

const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";
const latLng = ([lng, lat]) => ({ lat, lng });

function projectPin() {
  const pin = document.createElement("div");
  pin.className = styles.projectPin;
  pin.textContent = "ÇİNARLI PARK";
  return pin;
}

function timeBadge(time, estimateLabel) {
  const badge = document.createElement("div");
  badge.className = styles.timeBadge;
  badge.dataset.routeTime = time;
  badge.title = estimateLabel;
  badge.setAttribute("aria-label", `${time} · ${estimateLabel}`);
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("stroke-width", "1.7");
  icon.setAttribute("stroke-linecap", "round");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M14 4h.01M7 21l3-6-2-3m9 9-2-7-4-3 1-4m-6 5 2-5 4-1 4 5h4");
  icon.append(path);
  const value = document.createElement("span");
  value.textContent = time;
  badge.append(icon, value);
  return badge;
}

export default function GoogleWalkingMap({ apiKey, origin, active, locale, mapTitle, labels, onError, onRouteInfo }) {
  const container = useRef(null);
  const [api, setApi] = useState(null);
  const lat = origin?.lat;
  const lng = origin?.lng;

  useEffect(() => {
    let cancelled = false;
    let instance;
    let project;
    let started = false;
    const fail = () => { if (!cancelled) onError(); };
    window.addEventListener(GOOGLE_MAPS_AUTH_ERROR, fail);
    const start = async () => {
      if (started || cancelled) return;
      started = true;
      try {
        const maps = await loadGoogleMaps(apiKey, locale);
        const [{ Map, Polyline }, { AdvancedMarkerElement }, { LatLngBounds }] = await Promise.all([
          maps.importLibrary("maps"), maps.importLibrary("marker"), maps.importLibrary("core"),
        ]);
        if (cancelled) return;
        instance = new Map(container.current, {
          center: { lat, lng }, zoom: 15, mapId: MAP_ID,
          mapTypeId: "roadmap", mapTypeControl: false,
          fullscreenControl: true, zoomControl: true, streetViewControl: true,
          gestureHandling: "cooperative", tilt: 0,
        });
        project = new AdvancedMarkerElement({ map: instance, position: { lat, lng }, title: "Çinarlı Park", zIndex: 10 });
        project.append(projectPin());
        const getRoute = createWalkingRouteLoader(async (request) => {
          const { Route } = await maps.importLibrary("routes");
          return Route.computeRoutes(request);
        });
        setApi({ map: instance, maps, Polyline, AdvancedMarkerElement, LatLngBounds, getRoute });
        container.current.dataset.mapLoaded = "true";
      } catch { fail(); }
    };
    // This section is below the fold; don't load a paid map until it is nearby.
    const visibility = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        visibility.disconnect();
        void start();
      }
    }, { rootMargin: "300px" });
    visibility.observe(container.current);
    return () => {
      cancelled = true;
      visibility.disconnect();
      window.removeEventListener(GOOGLE_MAPS_AUTH_ERROR, fail);
      if (project) project.map = null;
      if (instance) window.google?.maps?.event?.clearInstanceListeners(instance);
    };
  }, [apiKey, lat, lng, locale, onError]);

  useEffect(() => {
    if (!api) return;
    const { map, maps, Polyline, AdvancedMarkerElement, LatLngBounds, getRoute } = api;
    let cancelled = false;
    const markers = [];
    const lines = [];
    const bounds = new LatLngBounds();
    bounds.extend(origin);
    const hasDestination = isMapPoint(active?.location);
    if (hasDestination) {
      markers.push(new AdvancedMarkerElement({ map, position: active.location, title: active.name ?? active.label }));
      bounds.extend(active.location);
    }
    const fit = () => {
      const mobile = container.current.clientWidth < 500;
      if (hasDestination) {
        map.fitBounds(bounds, { top: 75, right: mobile ? 60 : 90, bottom: mobile ? 205 : 165, left: mobile ? 65 : 90 });
      } else {
        map.setCenter(origin);
        map.setZoom(15);
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container.current);
    const element = container.current;
    element.dataset.selectedRoute = active?.key ?? "overview";
    element.dataset.routeVertices = "0";
    if (hasDestination) {
      onRouteInfo({ status: "loading", warnings: [] });
      getRoute(origin, active.location).then(({ coordinates, warnings }) => {
        if (cancelled) return;
        const path = coordinates.map(latLng);
        path.forEach((point) => bounds.extend(point));
        // Use Google's walking geometry and familiar blue dots. Do not render
        // Google's duration/popover; our separate badge uses the admin estimate.
        lines.push(new Polyline({
          map, path, strokeOpacity: 0, clickable: false,
          icons: [{ icon: { path: maps.SymbolPath.CIRCLE, scale: 3.5, fillColor: "#1a73e8", fillOpacity: 1, strokeColor: "#ffffff", strokeWeight: 1.5 }, offset: "0", repeat: "12px" }],
        }));
        const badge = new AdvancedMarkerElement({ map, position: latLng(pointAlongRoute(coordinates)), zIndex: 20, anchorLeft: "-50%", anchorTop: "-120%" });
        badge.append(timeBadge(active.time, labels.projectEstimate));
        markers.push(badge);
        element.dataset.routeVertices = String(coordinates.length);
        onRouteInfo({ status: "ready", warnings });
        fit();
      }).catch(() => {
        if (!cancelled) onRouteInfo({ status: "error", warnings: [] });
      });
    } else onRouteInfo({ status: "idle", warnings: [] });
    return () => {
      cancelled = true;
      observer.disconnect();
      markers.forEach((marker) => { marker.map = null; });
      lines.forEach((line) => line.setMap(null));
    };
  }, [api, active, origin, labels.projectEstimate, onRouteInfo]);

  return <div ref={container} className={styles.map} role="region" aria-label={mapTitle} />;
}
