import type { WeatherAlert } from '../types/weather';

const NWS_ALERTS_URL =
  'https://api.weather.gov/alerts/active?status=actual&message_type=alert&severity=Extreme,Severe,Moderate';

let cachedAlerts: { data: WeatherAlert[]; fetchedAt: number } | null = null;
const ALERTS_TTL_MS = 5 * 60 * 1000;

const SEVERITY_RANK: Record<WeatherAlert['severity'], number> = {
  Extreme: 0,
  Severe: 1,
  Moderate: 2,
  Minor: 3,
  Unknown: 4,
};

export async function fetchOfficialAlerts(forceRefresh = false): Promise<WeatherAlert[]> {
  if (!forceRefresh && cachedAlerts && Date.now() - cachedAlerts.fetchedAt < ALERTS_TTL_MS) {
    return cachedAlerts.data;
  }

  const res = await fetch(NWS_ALERTS_URL);

  if (!res.ok) {
    throw new Error(`Official alerts API error (${res.status})`);
  }

  const json = await res.json();
  const features = Array.isArray(json.features) ? json.features : [];

  const parsed: WeatherAlert[] = features
    .map((f: Record<string, unknown>) => {
      const p = (f.properties || {}) as Record<string, unknown>;
      const rawSeverity = String(p.severity || 'Unknown');
      const severity: WeatherAlert['severity'] =
        rawSeverity === 'Extreme' ||
        rawSeverity === 'Severe' ||
        rawSeverity === 'Moderate' ||
        rawSeverity === 'Minor'
          ? rawSeverity
          : 'Unknown';

      return {
        id: String(f.id || p.id || Math.random()),
        title: String(p.headline || p.event || 'Weather Advisory'),
        event: String(p.event || 'Alert'),
        severity,
        certainty: String(p.certainty || 'Unknown'),
        urgency: String(p.urgency || 'Unknown'),
        areaDesc: String(p.areaDesc || 'Affected region'),
        headline: String(p.headline || p.event || ''),
        description: String(p.description || ''),
        instruction: p.instruction ? String(p.instruction) : undefined,
        senderName: String(p.senderName || 'NOAA National Weather Service'),
        effective: String(p.effective || p.sent || ''),
        expires: String(p.expires || p.ends || ''),
        sourceUrl: typeof p['@id'] === 'string' ? p['@id'] : 'https://www.weather.gov/',
        sourceName: 'NOAA / NWS (United States & Territories)',
      };
    })
    .sort((a: WeatherAlert, b: WeatherAlert) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity])
    .slice(0, 60);

  cachedAlerts = { data: parsed, fetchedAt: Date.now() };
  return parsed;
}
