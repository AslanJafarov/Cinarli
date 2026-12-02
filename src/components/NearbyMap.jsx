"use client";
import { useCallback, useState } from "react";
import { isMapPoint, locationEmbedUrl, walkingDirectionsUrl } from "../lib/mapLocation";
import GoogleWalkingMap from "./GoogleWalkingMap";

const GOOGLE_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

const iconPaths = {
  transit: "M8 3h8a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-3 8h14M8 19l-2 3m10-3 2 3M8 15h.01M16 15h.01M12 3v8",
  school: "m3 10 9-6 9 6M5 9v11h14V9M10 20v-6h4v6M12 8v2",
  supermarket: "M3 4h2l2 12h11l3-9H6m3 13h.01M17 20h.01",
  park: "m12 3-5 6h3l-5 6h5v6h4v-6h5l-5-6h3L12 3Z",
  clinic: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z",
  walk: "M14 4h.01M7 21l3-6-2-3m9 9-2-7-4-3 1-4m-6 5 2-5 4-1 4 5h4",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  pin: "M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0ZM12 7v6m-3-3h6",
};

function MapIcon({ name, className = "size-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={iconPaths[name] ?? iconPaths.pin} />
    </svg>
  );
}


export default function NearbyMap({ origin, places, nearbyTitle, routeLabel, locale, mapTitle, labels }) {
  const [activeKey, setActiveKey] = useState(places[0]?.key ?? null);
  const [failed, setFailed] = useState(false);
  const [routeInfo, setRouteInfo] = useState({ status: "idle", warnings: [] });
  const fallback = useCallback(() => setFailed(true), []);
  const active = places.find((place) => place.key === activeKey);
  const destination = isMapPoint(active?.location) ? active.location : null;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${origin.lat},${origin.lng}`)}`;
  const activeDirectionsUrl = destination ? walkingDirectionsUrl(origin, destination) : null;
  const useEmbed = !GOOGLE_KEY || failed;

  return (
    <div className="mt-[clamp(28px,3.3vw,64px)] grid gap-[clamp(28px,3.5vw,68px)] lg:grid-cols-[minmax(0,62fr)_minmax(0,27fr)] lg:items-stretch">
      <div className="relative isolate h-[470px] w-full min-w-0 overflow-hidden rounded-[clamp(18px,2vw,40px)] border border-[#dfe4d9] bg-[#e9e7e1] sm:h-[540px] lg:h-auto lg:min-h-[600px]" data-nearby-map={useEmbed ? "google-embed" : "google-custom"}>
        {useEmbed ? (
          <iframe title={mapTitle} src={locationEmbedUrl(origin, destination, locale)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="absolute inset-0 h-full w-full border-0" />
        ) : (
          <GoogleWalkingMap apiKey={GOOGLE_KEY} origin={origin} active={active} locale={locale} mapTitle={mapTitle} labels={labels} onError={fallback} onRouteInfo={setRouteInfo} />
        )}
        {active && <button type="button" onClick={() => setActiveKey(null)} aria-label={labels.resetMap} title={labels.resetMap} className="absolute left-4 top-4 grid size-10 cursor-pointer place-items-center rounded-full border border-[#12271e]/10 bg-[#fffefa] text-[#12271e] shadow-sm hover:bg-[#f6f5f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24503a] sm:left-6 sm:top-6"><MapIcon name="pin" /></button>}
        <div className="pointer-events-none absolute bottom-10 left-3 right-[76px] sm:bottom-10 sm:left-5 sm:right-[84px]" aria-live="polite" aria-atomic="true">
          <div className="pointer-events-auto flex items-center gap-3 rounded-[18px] border border-[#dce3d7] bg-[#fffefa]/95 p-3.5 text-[#12271e] shadow-[0_6px_24px_rgba(18,39,30,0.08)] sm:gap-4 sm:p-4" data-map-place-panel>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e9eee4] text-[#24503a]"><MapIcon name={active?.key ?? "pin"} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#7a8277]">{active ? labels.project : "ÇİNARLI PARK"}</p>
              <p className="mt-1 text-[12px] leading-snug font-medium sm:text-[15px]">{active ? active.name ?? active.label : labels.selectPlace}</p>
              <p className="mt-1 text-[9px] leading-snug text-[#747d70] sm:text-[10px]">{active ? labels.projectEstimate : labels.selectPlaceHint}</p>
            </div>
            {active && <div className="flex shrink-0 flex-col items-end gap-2">
              <span className="whitespace-nowrap text-[16px] font-semibold text-[#24503a] sm:text-[20px]" data-map-walking-time>{active.time}</span>
              {activeDirectionsUrl && <a href={activeDirectionsUrl} target="_blank" rel="noopener noreferrer" aria-label={labels.openGoogleMaps} title={labels.openGoogleMaps} className="grid size-7 place-items-center rounded-full border border-[#dce3d7] text-[#24503a] hover:bg-[#e9eee4] focus-visible:outline-2 focus-visible:outline-[#24503a]"><MapIcon name="arrow" className="size-4" /></a>}
            </div>}
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-[clamp(22px,1.8vw,35px)] leading-tight">{nearbyTitle}</h3>
          <span className="flex shrink-0 items-center gap-1.5 text-[12px] text-[#6b756c]"><MapIcon name="walk" className="size-4" />{labels.onFoot}</span>
        </div>
        <ul className="mt-[clamp(14px,1.4vw,28px)] flex flex-col gap-[clamp(10px,1vw,18px)]">
          {places.map((place) => {
            const isActive = place.key === activeKey;
            return (
              <li key={place.key}>
                <button type="button" aria-pressed={isActive} onClick={() => setActiveKey(isActive ? null : place.key)} className={`flex min-h-[76px] w-full cursor-pointer items-center gap-3 rounded-[clamp(16px,1.2vw,24px)] px-[clamp(16px,1.5vw,28px)] py-3 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#24503a] ${isActive ? "bg-[#24503a] text-white" : "bg-white text-[#1a2a22] hover:bg-[#eeeee5]"}`}>
                  <span className={`grid size-[38px] shrink-0 place-items-center rounded-full ${isActive ? "bg-[#e8e1cd] text-[#24503a]" : "bg-[#edf1e9] text-[#24503a]"}`}><MapIcon name={place.key} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[clamp(15px,1.1vw,21px)] leading-tight">{place.label}</span>
                    {place.name && <span className={`mt-1 block text-[clamp(11px,0.8vw,15px)] leading-snug ${isActive ? "text-white/75" : "text-[#6c6b66]"}`}>{place.name}</span>}
                  </span>
                  <span className={`shrink-0 whitespace-nowrap text-[clamp(14px,1vw,19px)] ${isActive ? "text-[#f0ede6]" : "text-[#2a5a40]"}`}>{place.time}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-[11px] leading-relaxed text-[#747970]">{labels.estimateNote}</p>
        {!useEmbed && routeInfo.status === "error" && <p role="status" className="mt-2 text-[11px] leading-relaxed text-[#785319]">{labels.routeUnavailable}</p>}
        {!useEmbed && routeInfo.warnings.map((warning, index) => <p key={index} className="mt-2 text-[11px] leading-relaxed text-[#747970]">{warning}</p>)}
        <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="mt-5 flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-full bg-[#12271e] px-6 py-4 text-[clamp(12px,0.9vw,16px)] leading-snug uppercase tracking-[0.02em] text-[#f0ede6] transition-colors hover:bg-[#24503a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#24503a]">
          {routeLabel}<MapIcon name="arrow" className="size-5 shrink-0" />
        </a>
      </div>
    </div>
  );
}
