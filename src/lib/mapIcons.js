export const mapIconPaths = {
  transit: "M8 3h8a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-3 8h14M8 19l-2 3m10-3 2 3M8 15h.01M16 15h.01M12 3v8",
  school: "m3 10 9-6 9 6M5 9v11h14V9M10 20v-6h4v6M12 8v2",
  supermarket: "M3 4h2l2 12h11l3-9H6m3 13h.01M17 20h.01",
  park: "m12 3-5 6h3l-5 6h5v6h4v-6h5l-5-6h3L12 3Z",
  clinic: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z",
  project: "M4 7 12 2l8 5v10l-8 5-8-5V7Zm8-1v12m-4-7 4 4 4-4m-7-3 3 3 3-3",
  walk: "M14 4h.01M7 21l3-6-2-3m9 9-2-7-4-3 1-4m-6 5 2-5 4-1 4 5h4",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  pin: "M12 3a7 7 0 0 0-7 7c0 5 7 11 7 11s7-6 7-11a7 7 0 0 0-7-7Zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z",
};

export function mapIconElement(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", mapIconPaths[name] ?? mapIconPaths.pin); svg.append(path);
  return svg;
}
