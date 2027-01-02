import { useId } from "react";
import { MapPin, X } from "lucide-react";

export function matchesCity(city, filter) {
  return !filter || filter === "All" || String(city || "").trim().toLowerCase().includes(filter.trim().toLowerCase());
}

export default function AdminCityFilter({ cities, value, onChange }) {
  const id = useId();
  const input = value === "All" ? "" : value;
  const options = [...new Set(cities.filter((city) => city && city !== "All"))].sort((a, b) => a.localeCompare(b));
  return <div className="ad-search ad-city-filter">
    <MapPin size={15} aria-hidden="true" />
    <input list={id} aria-label="Filter by city" placeholder="Search city..." value={input}
      onChange={(event) => onChange(event.target.value || "All")} />
    <datalist id={id}>{options.filter((city) => matchesCity(city, input)).map((city) => <option key={city} value={city} />)}</datalist>
    {input && <button type="button" className="ad-city-clear" onClick={() => onChange("All")} aria-label="Clear city filter"><X size={14} /></button>}
  </div>;
}
