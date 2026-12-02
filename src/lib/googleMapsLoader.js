export const GOOGLE_MAPS_AUTH_ERROR = "cinarli:google-maps-auth-error";
let mapsPromise;

export function loadGoogleMaps(apiKey, locale) {
  if (window.google?.maps?.importLibrary) return Promise.resolve(window.google.maps);
  if (!apiKey) return Promise.reject(new Error("Google Maps key is not configured"));
  mapsPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      clearTimeout(timeout);
      mapsPromise = undefined;
      script.remove();
      window.dispatchEvent(new Event(GOOGLE_MAPS_AUTH_ERROR));
      reject(new Error("Google Maps could not load"));
    };
    const timeout = setTimeout(fail, 20000);
    window.gm_authFailure = fail;
    window.__cinarliGoogleMapsReady = () => {
      clearTimeout(timeout);
      resolve(window.google.maps);
    };
    const query = new URLSearchParams({
      key: apiKey, v: "weekly", loading: "async", language: locale,
      region: "AZ", auth_referrer_policy: "origin", callback: "__cinarliGoogleMapsReady",
    });
    script.src = `https://maps.googleapis.com/maps/api/js?${query}`;
    script.async = true;
    script.onerror = fail;
    document.head.append(script);
  });
  return mapsPromise;
}
