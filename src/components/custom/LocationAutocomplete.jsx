import React, { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";

// Free OpenStreetMap geocoder (no API key needed). Public demo server.
const PHOTON_URL = "https://photon.komoot.io/api/";

// Build a clean "City, State, Country" label from a Photon result.
function toLabel(props) {
  const parts = [props.name, props.state, props.country].filter(Boolean);
  return [...new Set(parts)].join(", ");
}

function LocationAutocomplete({ value, onSelect }) {
  const [query, setQuery] = useState(value || "");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef(null);

  // Close the dropdown when clicking outside it.
  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Debounced search so we don't call the API on every keystroke.
  useEffect(() => {
    if (!query || query.length < 3) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({ q: query, limit: "5", lang: "en" });
        // Bias toward places (cities/states/countries), not streets or houses.
        ["city", "county", "state", "country", "locality"].forEach((l) =>
          params.append("layer", l)
        );
        const res = await fetch(`${PHOTON_URL}?${params.toString()}`);
        const data = await res.json();
        const items = (data?.features || [])
          .map((f) => toLabel(f.properties))
          .filter(Boolean);
        setResults([...new Set(items)]); // unique labels only
        setOpen(true);
      } catch (err) {
        console.warn("Location search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  const handlePick = (label) => {
    setQuery(label);
    onSelect(label); // canonical name picked from the list
    setResults([]);
    setOpen(false);
  };

  return (
    <div ref={boxRef} className="relative max-w-2xl mx-auto">
      <Input
        className="text-center"
        type="text"
        placeholder="Ex: Udupi, Karnataka, India"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onSelect(e.target.value); // free typing is allowed too
        }}
        onFocus={() => results.length && setOpen(true)}
        required
      />
      {loading && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-primary/50">
          …
        </span>
      )}
      {open && results.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full rounded-md border border-foreground/20 bg-background shadow-lg overflow-hidden">
          {results.map((label) => (
            <li
              key={label}
              onClick={() => handlePick(label)}
              className="px-4 py-2 text-sm text-left cursor-pointer hover:bg-foreground/10 transition-colors"
            >
              📍 {label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LocationAutocomplete;
