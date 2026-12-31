import type { GeoLocation } from '../types/weather';

const GEOCODING_BASE =
  import.meta.env.VITE_OPEN_METEO_GEOCODING_BASE || 'https://geocoding-api.open-meteo.com/v1';

export async function searchLocations(query: string, signal?: AbortSignal): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '8',
    language: 'en',
    format: 'json',
  });

  const res = await fetch(`${GEOCODING_BASE}/search?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Search error (${res.status})`);
  }
  const json = await res.json();
  if (!Array.isArray(json.results)) return [];

  return json.results.map((r: Record<string, unknown>) => ({
    id: `geo_${r.id}`,
    name: String(r.name || ''),
    country: String(r.country || ''),
    countryCode: String(r.country_code || ''),
    admin1: r.admin1 ? String(r.admin1) : undefined,
    latitude: Number(r.latitude),
    longitude: Number(r.longitude),
    timezone: r.timezone ? String(r.timezone) : undefined,
    population: r.population ? Number(r.population) : undefined,
  }));
}

/**
 * Reverse geocode coordinates using OpenStreetMap Nominatim (free, respectful single-call usage)
 * with graceful coordinate-label fallback.
 */
export async function reverseGeocode(lat: number, lon: number): Promise<GeoLocation> {
  const fallback: GeoLocation = {
    id: `coord_${lat.toFixed(3)}_${lon.toFixed(3)}`,
    name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    country: 'Selected coordinates',
    countryCode: '',
    latitude: lat,
    longitude: lon,
  };

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!res.ok) return fallback;
    const data = await res.json();
    const addr = data.address || {};
    const name =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.county ||
      addr.state_district ||
      addr.state ||
      data.name ||
      fallback.name;
    return {
      id: `coord_${lat.toFixed(3)}_${lon.toFixed(3)}`,
      name,
      country: addr.country || 'Earth',
      countryCode: (addr.country_code || '').toUpperCase(),
      admin1: addr.state || addr.region,
      latitude: lat,
      longitude: lon,
    };
  } catch {
    return fallback;
  }
}
