"use client";

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { loadFreeMap } from "../../lib/freeMap";
import { isMapPoint } from "../../lib/mapLocation";

export default function MapPointPicker({ origin, point, onChange }) {
  const element = useRef(null), initial = useRef(origin), onPick = useRef(onChange);
  const [api, setApi] = useState(null), [failed, setFailed] = useState(false);
  useEffect(() => { onPick.current = onChange; }, [onChange]);
  useEffect(() => {
    let cancelled = false, map, marker, timer, observer;
    const controller = new AbortController();
    loadFreeMap("az", controller.signal).then(({ lib, style }) => {
      if (cancelled) return;
      const buildings = style.layers.find((layer) => layer.id === "building-3d");
      if (buildings) buildings.layout = {...buildings.layout, visibility:"none"};
      map = new lib.Map({ container: element.current, style, center: [initial.current.lng, initial.current.lat], zoom: 16, attributionControl: true, canvasContextAttributes:{antialias:true} });
      observer = new ResizeObserver(() => { map.resize(); map.triggerRepaint(); });
      observer.observe(element.current);
      map.addControl(new lib.NavigationControl({ showCompass: false }), "top-right");
      timer = setTimeout(() => { if (!cancelled && !map.isStyleLoaded()) setFailed(true); }, 20000);
      map.once("load", () => {
        clearTimeout(timer);
        if (cancelled) return;
        marker = new lib.Marker({ color: "#24533c", draggable: true }).setLngLat([initial.current.lng, initial.current.lat]).addTo(map);
        marker.on("dragend", () => { const point = marker.getLngLat(); onPick.current({lat: Number(point.lat.toFixed(7)), lng: Number(point.lng.toFixed(7))}); });
        map.on("click", (event) => onPick.current({lat: Number(event.lngLat.lat.toFixed(7)), lng: Number(event.lngLat.lng.toFixed(7))}));
        setApi({map, marker, lib}); element.current.dataset.pickerLoaded = "true";
      });
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => {cancelled = true; clearTimeout(timer); controller.abort(); observer?.disconnect(); map?.remove();};
  }, []);
  useEffect(() => {
    if (!api || !isMapPoint(point)) return;
    api.marker.setLngLat([point.lng, point.lat]); api.map.jumpTo({center:[point.lng, point.lat]});
    const project = new api.lib.Marker({color:"#83965c", scale:0.7}).setLngLat([origin.lng,origin.lat]).addTo(api.map);
    // Refresh after React's layout has settled. Recreating a resize observer for
    // every selected point can clear a freshly rendered WebGL frame.
    const frame = requestAnimationFrame(() => { api.map.resize(); api.map.triggerRepaint(); });
    return () => { project.remove(); cancelAnimationFrame(frame); };
  }, [api, origin, point]);
  return <div>
    <div ref={element} className="h-[360px] overflow-hidden rounded-xl border border-[#16201b]/15 bg-[#eeecdf]" role="region" aria-label="Nöqtə seçmək üçün xəritə" />
    <p className="mt-2 text-xs text-[#65685f]" role="status">{failed ? "Xəritə açılmadı. Koordinatları aşağıdakı sahələrə əl ilə daxil edə bilərsiniz." : "Xəritədə basın və ya tünd yaşıl nişanı sürüşdürün. Açıq yaşıl nişan layihənin girişidir."}</p>
  </div>;
}
