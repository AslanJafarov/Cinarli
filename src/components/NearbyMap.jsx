"use client";

import { useCallback, useState } from "react";
import { isMapPoint, locationEmbedUrl, walkingDirectionsUrl } from "../lib/mapLocation";
import { savedWalkingRoute } from "../lib/walkingRoutes";
import FreeWalkingMap from "./FreeWalkingMap";
import MapIcon from "./MapIcon";
import styles from "./NearbyMap.module.css";

export default function NearbyMap({ address, origin, places, nearbyTitle, routeLabel, locale, mapTitle, labels }) {
  const [activeKey, setActiveKey] = useState(null);
  const [threeD, setThreeD] = useState(true);
  const [failed, setFailed] = useState(false);
  const fallback = useCallback(() => setFailed(true), []);
  const select = useCallback((key) => setActiveKey(key), []);
  const active = places.find((place) => place.key === activeKey);
  const destination = isMapPoint(active?.location) ? active.location : null;
  const route = savedWalkingRoute(origin, active);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${origin.lat},${origin.lng}`)}`;

  return <div className={styles.root}>
    <div className={styles.shell} data-nearby-map={failed ? "google-embed" : "openfreemap"}>
      {failed ? <iframe title={mapTitle} src={locationEmbedUrl(origin, destination, locale)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className={styles.map} /> :
        <FreeWalkingMap origin={origin} places={places} active={active} locale={locale} mapTitle={mapTitle} labels={labels} threeD={threeD} onSelect={select} onError={fallback} />}
      <div className={styles.toolbar}>
        <div className={styles.categories} role="group" aria-label={nearbyTitle}>
          <button type="button" aria-pressed={!active} onClick={() => select(null)} className={styles.category}><MapIcon name="pin" />{labels.allPlaces}</button>
          {places.map((place) => <button type="button" key={place.key} aria-pressed={activeKey === place.key} onClick={() => select(activeKey === place.key ? null : place.key)} className={styles.category}><MapIcon name={place.key} />{place.label}</button>)}
        </div>
        {!failed && <div className={styles.viewToggle} role="group" aria-label={labels.mapView}>
          {[false, true].map((value) => <button type="button" key={String(value)} aria-pressed={threeD === value} onClick={() => setThreeD(value)}>{value ? "3D" : "2D"}</button>)}
        </div>}
      </div>
      <button type="button" onClick={() => select(null)} aria-label={labels.resetMap} title={labels.resetMap} className={styles.reset}><MapIcon name="pin" /></button>
      {active ? <div className={styles.routeCard} aria-live="polite" aria-atomic="true" data-map-place-panel>
        <span className={styles.cardIcon}><MapIcon name={active.key} /></span>
        <div className={styles.cardText}><p>{active.name ?? active.label}</p><small>{active.inBuilding ? labels.inBuilding : labels.projectEstimate}</small></div>
        <span className={`${styles.cardTime} ${active.inBuilding ? styles.buildingTime : ""}`} data-map-walking-time>{active.time}</span>
        {destination && !active.inBuilding && <a href={walkingDirectionsUrl(origin, destination)} target="_blank" rel="noopener noreferrer" aria-label={labels.openGoogleMaps} title={labels.openGoogleMaps} className={styles.external}><MapIcon name="arrow" /></a>}
      </div> : <p className={styles.mapHint}>{labels.selectPlaceHint}</p>}
    </div>
    <div className={styles.underMap}><p>{address}</p><p>{labels.estimateNote}</p></div>
    {active && !active.inBuilding && !route && <p role="status" className={styles.notice}>{labels.routeUnavailable}</p>}
    {failed && <p role="status" className={styles.notice}>{labels.mapUnavailable}</p>}
    <ul className={styles.places} aria-label={nearbyTitle}>
      {places.map((place) => <li key={place.key}><button type="button" aria-pressed={activeKey === place.key} onClick={() => select(activeKey === place.key ? null : place.key)} className={styles.place} data-place-key={place.key}>
        <span className={styles.cardIcon}><MapIcon name={place.key} /></span>
        <span className={styles.placeText}><strong>{place.label}</strong>{place.name && <small>{place.name}</small>}</span>
        <span className={`${styles.placeTime} ${place.inBuilding ? styles.buildingTime : ""}`}>{place.time}</span>
      </button></li>)}
    </ul>
    <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={styles.officeLink}>{routeLabel}<MapIcon name="arrow" /></a>
  </div>;
}
