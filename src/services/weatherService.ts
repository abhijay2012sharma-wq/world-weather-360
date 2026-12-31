import type { BatchWeatherPoint, FullWeatherData, GeoLocation } from '../types/weather';

const API_BASE = import.meta.env.VITE_OPEN_METEO_API_BASE || 'https://api.open-meteo.com/v1';

const FORECAST_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const BATCH_CACHE_TTL_MS = 10 * 60 * 1000;

interface CacheEntry<T> {
  data: T;
  fetchedAt: number;
}

const memoryForecastCache = new Map<string, CacheEntry<FullWeatherData>>();
const memoryBatchCache = new Map<string, CacheEntry<BatchWeatherPoint[]>>();

function coordKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`;
}

function readLocalCache<T>(key: string): CacheEntry<T> | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as CacheEntry<T>;
  } catch {
    return null;
  }
}

function writeLocalCache<T>(key: string, entry: CacheEntry<T>): void {
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export async function fetchFullWeather(
  location: GeoLocation,
  forceRefresh = false
): Promise<FullWeatherData> {
  const key = coordKey(location.latitude, location.longitude);
  const storageKey = `ww360_fc_${key}`;

  if (!forceRefresh) {
    const mem = memoryForecastCache.get(key);
    if (mem && Date.now() - mem.fetchedAt < FORECAST_CACHE_TTL_MS) {
      return { ...mem.data, location, isCached: true };
    }
    const local = readLocalCache<FullWeatherData>(storageKey);
    if (local && Date.now() - local.fetchedAt < FORECAST_CACHE_TTL_MS) {
      memoryForecastCache.set(key, local);
      return { ...local.data, location, isCached: true };
    }
  }

  const params = new URLSearchParams({
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'showers',
      'snowfall',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'visibility',
      'uv_index',
      'wind_speed_10m',
      'wind_direction_10m',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_gusts_10m_max',
      'wind_direction_10m_dominant',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const url = `${API_BASE}/forecast?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Weather API error (${res.status}). Please retry.`);
  }
  const json = await res.json();

  if (!json.current || !json.hourly || !json.daily) {
    throw new Error('Incomplete weather data received from provider.');
  }

  // Align hourly slice to start from the current hour in location timezone
  const currentHourPrefix = String(json.current.time).slice(0, 13);
  let startIdx = (json.hourly.time as string[]).findIndex((t) => t.startsWith(currentHourPrefix));
  if (startIdx < 0) startIdx = 0;

  const hourly = (json.hourly.time as string[])
    .slice(startIdx, startIdx + 24)
    .map((time, offset) => {
      const i = startIdx + offset;
      return {
        time,
        temperature: json.hourly.temperature_2m[i] ?? 0,
        feelsLike: json.hourly.apparent_temperature[i] ?? 0,
        humidity: json.hourly.relative_humidity_2m[i] ?? 0,
        precipitationProbability: json.hourly.precipitation_probability?.[i] ?? 0,
        precipitation: json.hourly.precipitation?.[i] ?? 0,
        weatherCode: json.hourly.weather_code?.[i] ?? 0,
        cloudCover: json.hourly.cloud_cover?.[i] ?? 0,
        visibility: json.hourly.visibility?.[i],
        uvIndex: json.hourly.uv_index?.[i],
        windSpeed: json.hourly.wind_speed_10m?.[i] ?? 0,
        windDirection: json.hourly.wind_direction_10m?.[i] ?? 0,
        isDay: Boolean(json.hourly.is_day?.[i] ?? 1),
      };
    });

  const daily = (json.daily.time as string[]).map((date, i) => ({
    date,
    weatherCode: json.daily.weather_code?.[i] ?? 0,
    tempMax: json.daily.temperature_2m_max?.[i] ?? 0,
    tempMin: json.daily.temperature_2m_min?.[i] ?? 0,
    feelsLikeMax: json.daily.apparent_temperature_max?.[i] ?? 0,
    feelsLikeMin: json.daily.apparent_temperature_min?.[i] ?? 0,
    sunrise: json.daily.sunrise?.[i] ?? '',
    sunset: json.daily.sunset?.[i] ?? '',
    uvIndexMax: json.daily.uv_index_max?.[i] ?? 0,
    precipitationSum: json.daily.precipitation_sum?.[i] ?? 0,
    precipitationProbabilityMax: json.daily.precipitation_probability_max?.[i] ?? 0,
    windSpeedMax: json.daily.wind_speed_10m_max?.[i] ?? 0,
    windGustsMax: json.daily.wind_gusts_10m_max?.[i] ?? 0,
    windDirectionDominant: json.daily.wind_direction_10m_dominant?.[i] ?? 0,
  }));

  const fetchedAt = Date.now();
  const data: FullWeatherData = {
    location,
    current: {
      latitude: json.latitude,
      longitude: json.longitude,
      timezone: json.timezone || 'UTC',
      utcOffsetSeconds: json.utc_offset_seconds ?? 0,
      elevation: json.elevation,
      time: json.current.time,
      temperature: json.current.temperature_2m,
      feelsLike: json.current.apparent_temperature,
      humidity: json.current.relative_humidity_2m,
      precipitation: json.current.precipitation ?? 0,
      rain: json.current.rain ?? 0,
      showers: json.current.showers ?? 0,
      snowfall: json.current.snowfall ?? 0,
      weatherCode: json.current.weather_code ?? 0,
      cloudCover: json.current.cloud_cover ?? 0,
      pressureMsl: json.current.pressure_msl ?? 1013,
      surfacePressure: json.current.surface_pressure ?? 1013,
      windSpeed: json.current.wind_speed_10m ?? 0,
      windDirection: json.current.wind_direction_10m ?? 0,
      windGusts: json.current.wind_gusts_10m ?? 0,
      isDay: Boolean(json.current.is_day),
      visibility: hourly[0]?.visibility,
      uvIndex: hourly[0]?.uvIndex,
    },
    hourly,
    daily,
    fetchedAt,
    isCached: false,
    provider: 'Open-Meteo Weather Forecast API',
  };

  const entry: CacheEntry<FullWeatherData> = { data, fetchedAt };
  memoryForecastCache.set(key, entry);
  writeLocalCache(storageKey, entry);
  return data;
}

/**
 * Batch fetch current weather for multiple locations in minimal HTTP calls.
 * Open-Meteo supports up to ~100 coordinate pairs per request via comma-separated lists.
 */
export async function fetchBatchCurrentWeather(
  locations: Array<{ id: string; latitude: number; longitude: number }>,
  cacheKey: string,
  forceRefresh = false
): Promise<BatchWeatherPoint[]> {
  if (locations.length === 0) return [];

  if (!forceRefresh) {
    const mem = memoryBatchCache.get(cacheKey);
    if (mem && Date.now() - mem.fetchedAt < BATCH_CACHE_TTL_MS) {
      return mem.data;
    }
    const local = readLocalCache<BatchWeatherPoint[]>(`ww360_batch_${cacheKey}`);
    if (local && Date.now() - local.fetchedAt < BATCH_CACHE_TTL_MS) {
      memoryBatchCache.set(cacheKey, local);
      return local.data;
    }
  }

  const chunkSize = 50;
  const results: BatchWeatherPoint[] = [];
  const fetchedAt = Date.now();

  for (let i = 0; i < locations.length; i += chunkSize) {
    const chunk = locations.slice(i, i + chunkSize);
    const lats = chunk.map((l) => l.latitude.toFixed(4)).join(',');
    const lons = chunk.map((l) => l.longitude.toFixed(4)).join(',');

    const params = new URLSearchParams({
      latitude: lats,
      longitude: lons,
      current: [
        'temperature_2m',
        'apparent_temperature',
        'relative_humidity_2m',
        'weather_code',
        'wind_speed_10m',
        'wind_direction_10m',
        'precipitation',
        'cloud_cover',
        'is_day',
      ].join(','),
      timezone: 'auto',
    });

    const res = await fetch(`${API_BASE}/forecast?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`Batch weather API error (${res.status})`);
    }
    const raw = await res.json();
    const list = Array.isArray(raw) ? raw : [raw];

    list.forEach((item, idx) => {
      const loc = chunk[idx];
      if (!loc || !item?.current) return;
      results.push({
        id: loc.id,
        latitude: loc.latitude,
        longitude: loc.longitude,
        temperature: item.current.temperature_2m,
        feelsLike: item.current.apparent_temperature,
        humidity: item.current.relative_humidity_2m,
        weatherCode: item.current.weather_code ?? 0,
        windSpeed: item.current.wind_speed_10m ?? 0,
        windDirection: item.current.wind_direction_10m ?? 0,
        precipitation: item.current.precipitation ?? 0,
        cloudCover: item.current.cloud_cover ?? 0,
        isDay: Boolean(item.current.is_day),
        time: item.current.time,
        fetchedAt,
      });
    });
  }

  const entry: CacheEntry<BatchWeatherPoint[]> = { data: results, fetchedAt };
  memoryBatchCache.set(cacheKey, entry);
  writeLocalCache(`ww360_batch_${cacheKey}`, entry);
  return results;
}

/**
 * Generates a real global lat/lon sampling grid (every 30 deg lon, 20 deg lat)
 * and fetches actual Open-Meteo model temperatures for the heatmap overlay.
 */
export function buildGlobalHeatmapGrid(): Array<{ id: string; latitude: number; longitude: number }> {
  const points: Array<{ id: string; latitude: number; longitude: number }> = [];
  const lats = [-50, -30, -10, 10, 30, 50, 66];
  const lons = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
  for (const lat of lats) {
    for (const lon of lons) {
      points.push({ id: `grid_${lat}_${lon}`, latitude: lat, longitude: lon });
    }
  }
  return points;
}
