import type { TempUnit } from '../types/weather';

export function convertTemp(tempC: number, unit: TempUnit): number {
  if (unit === 'F') return (tempC * 9) / 5 + 32;
  return tempC;
}

export function formatTemp(tempC: number, unit: TempUnit, decimals = 0): string {
  const val = convertTemp(tempC, unit);
  return `${val.toFixed(decimals)}°${unit}`;
}

export function formatTempShort(tempC: number, unit: TempUnit): string {
  return `${Math.round(convertTemp(tempC, unit))}°`;
}

export function formatWind(speedKmh: number, unit: TempUnit): string {
  if (unit === 'F') {
    return `${(speedKmh * 0.621371).toFixed(1)} mph`;
  }
  return `${speedKmh.toFixed(1)} km/h`;
}

export function degreesToCompass(deg: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round(((deg % 360) + 360) % 360 / 22.5) % 16;
  return dirs[idx];
}

export interface WmoDescription {
  label: string;
  category: 'clear' | 'partly-cloudy' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'thunderstorm';
}

export function decodeWmoCode(code: number): WmoDescription {
  switch (code) {
    case 0:
      return { label: 'Clear sky', category: 'clear' };
    case 1:
      return { label: 'Mainly clear', category: 'clear' };
    case 2:
      return { label: 'Partly cloudy', category: 'partly-cloudy' };
    case 3:
      return { label: 'Overcast', category: 'cloudy' };
    case 45:
      return { label: 'Fog', category: 'fog' };
    case 48:
      return { label: 'Depositing rime fog', category: 'fog' };
    case 51:
      return { label: 'Light drizzle', category: 'drizzle' };
    case 53:
      return { label: 'Moderate drizzle', category: 'drizzle' };
    case 55:
      return { label: 'Dense drizzle', category: 'drizzle' };
    case 56:
    case 57:
      return { label: 'Freezing drizzle', category: 'drizzle' };
    case 61:
      return { label: 'Slight rain', category: 'rain' };
    case 63:
      return { label: 'Moderate rain', category: 'rain' };
    case 65:
      return { label: 'Heavy rain', category: 'rain' };
    case 66:
    case 67:
      return { label: 'Freezing rain', category: 'rain' };
    case 71:
      return { label: 'Slight snow', category: 'snow' };
    case 73:
      return { label: 'Moderate snow', category: 'snow' };
    case 75:
      return { label: 'Heavy snow', category: 'snow' };
    case 77:
      return { label: 'Snow grains', category: 'snow' };
    case 80:
      return { label: 'Slight rain showers', category: 'rain' };
    case 81:
      return { label: 'Moderate rain showers', category: 'rain' };
    case 82:
      return { label: 'Violent rain showers', category: 'rain' };
    case 85:
    case 86:
      return { label: 'Snow showers', category: 'snow' };
    case 95:
      return { label: 'Thunderstorm', category: 'thunderstorm' };
    case 96:
    case 99:
      return { label: 'Thunderstorm with hail', category: 'thunderstorm' };
    default:
      return { label: 'Variable conditions', category: 'partly-cloudy' };
  }
}

/**
 * Scientific temperature color scale in Celsius:
 * Deep blue (<= -10°C) -> Light blue (0°C) -> Green (12°C) -> Yellow (22°C) -> Orange (32°C) -> Red (>= 40°C)
 */
export function getTempColor(tempC: number): string {
  if (tempC <= -10) return '#1d4ed8'; // Deep blue
  if (tempC <= 0) return '#0284c7'; // Cold blue
  if (tempC <= 8) return '#38bdf8'; // Light blue
  if (tempC <= 15) return '#10b981'; // Green / Moderate
  if (tempC <= 23) return '#eab308'; // Yellow / Warm
  if (tempC <= 31) return '#f97316'; // Orange / Hot
  return '#ef4444'; // Red / Extremely hot
}

export function getTempRGB(tempC: number): [number, number, number] {
  const stops: Array<{ t: number; rgb: [number, number, number] }> = [
    { t: -25, rgb: [29, 78, 216] },   // Deep blue
    { t: -5, rgb: [37, 99, 235] },    // Blue
    { t: 5, rgb: [56, 189, 248] },    // Light blue
    { t: 15, rgb: [16, 185, 129] },   // Green
    { t: 24, rgb: [234, 179, 8] },    // Yellow
    { t: 32, rgb: [249, 115, 22] },   // Orange
    { t: 42, rgb: [239, 68, 68] },    // Red
  ];
  if (tempC <= stops[0].t) return stops[0].rgb;
  if (tempC >= stops[stops.length - 1].t) return stops[stops.length - 1].rgb;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (tempC >= a.t && tempC <= b.t) {
      const f = (tempC - a.t) / (b.t - a.t);
      return [
        Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * f),
        Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * f),
        Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * f),
      ];
    }
  }
  return [16, 185, 129];
}

export function getTempLabel(tempC: number): string {
  if (tempC <= -5) return 'Very Cold';
  if (tempC <= 8) return 'Cold';
  if (tempC <= 18) return 'Moderate';
  if (tempC <= 27) return 'Warm';
  if (tempC <= 35) return 'Hot';
  return 'Extreme Heat';
}

export function getUvLabel(uv: number): string {
  if (uv < 3) return 'Low';
  if (uv < 6) return 'Moderate';
  if (uv < 8) return 'High';
  if (uv < 11) return 'Very High';
  return 'Extreme';
}

export function formatLocalTime(iso: string): string {
  if (!iso) return '--:--';
  const timePart = iso.includes('T') ? iso.split('T')[1] : iso;
  return timePart.slice(0, 5);
}

export function formatHourLabel(iso: string): string {
  const part = iso.includes('T') ? iso.split('T')[1] : iso;
  const hour = parseInt(part.slice(0, 2), 10);
  if (Number.isNaN(hour)) return part.slice(0, 5);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12} ${ampm}`;
}

export function formatDayName(dateStr: string, index: number): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const d = new Date(`${dateStr}T12:00:00Z`);
  return d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

export function formatShortDate(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function formatRelativeTime(timestampMs: number): string {
  const diffSec = Math.max(0, Math.round((Date.now() - timestampMs) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  return `${diffHr}h ago`;
}

export function getVisibilityKm(meters?: number): string {
  if (meters === undefined || meters === null) return 'N/A';
  return `${(meters / 1000).toFixed(1)} km`;
}
