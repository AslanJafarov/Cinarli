import { mapIconPaths } from "../lib/mapIcons";
export default function MapIcon({ name, className }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}><path d={mapIconPaths[name] ?? mapIconPaths.pin} /></svg>;
}
