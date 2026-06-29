import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/**
 * Parses "23.2594, 77.4096" into { lat, lng }. Returns null if not coordinates.
 */
export function parseLatLng(value) {
  if (typeof value !== "string") return null;
  const m = value.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
  if (!m) return null;
  const lat = parseFloat(m[1]);
  const lng = parseFloat(m[2]);
  return Number.isNaN(lat) || Number.isNaN(lng) ? null : { lat, lng };
}
