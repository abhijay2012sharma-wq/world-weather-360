import type { RadarData } from '../types/weather';

const RAINVIEWER_URL = 'https://api.rainviewer.com/public/weather-maps.json';

let cachedRadar: { data: RadarData; fetchedAt: number } | null = null;
const RADAR_TTL_MS = 5 * 60 * 1000;

export async function fetchRadarFrames(forceRefresh = false): Promise<RadarData> {
  if (!forceRefresh && cachedRadar && Date.now() - cachedRadar.fetchedAt < RADAR_TTL_MS) {
    return cachedRadar.data;
  }

  const res = await fetch(RAINVIEWER_URL);
  if (!res.ok) {
    throw new Error(`RainViewer radar API error (${res.status})`);
  }
  const json = await res.json();

  const data: RadarData = {
    host: json.host || 'https://tilecache.rainviewer.com',
    generated: json.generated || Math.floor(Date.now() / 1000),
    past: Array.isArray(json.radar?.past) ? json.radar.past : [],
    nowcast: Array.isArray(json.radar?.nowcast) ? json.radar.nowcast : [],
  };

  cachedRadar = { data, fetchedAt: Date.now() };
  return data;
}

export function buildRadarTileUrl(host: string, path: string, colorScheme = 4): string {
  // colorScheme 4 = The Weather Channel style precipitation ramp, 2 = Universal Blue
  return `${host}${path}/256/{z}/{x}/{y}/${colorScheme}/1_1.png`;
}
