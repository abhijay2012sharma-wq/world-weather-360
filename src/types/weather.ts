export type TempUnit = 'C' | 'F';
export type MapStyle = 'dark' | 'standard' | 'satellite' | 'terrain';
export type NavTab = 'world' | 'forecast' | 'explore' | 'alerts' | 'favourites';
export type OverlayLayer = 'temperature' | 'radar' | 'none';

export interface GeoLocation {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  admin1?: string; // State / province / region
  latitude: number;
  longitude: number;
  timezone?: string;
  population?: number;
  isMajor?: boolean; // Visible at global zoom
  isRegional?: boolean; // Visible at country zoom
  label?: string; // Custom label e.g. Home, School
}

export interface CurrentWeatherSnapshot {
  latitude: number;
  longitude: number;
  timezone: string;
  utcOffsetSeconds: number;
  elevation?: number;
  time: string;
  temperature: number; // Always stored in Celsius
  feelsLike: number;
  humidity: number;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weatherCode: number;
  cloudCover: number;
  pressureMsl: number;
  surfacePressure: number;
  windSpeed: number; // km/h
  windDirection: number; // degrees
  windGusts: number; // km/h
  isDay: boolean;
  visibility?: number; // meters
  uvIndex?: number;
}

export interface HourlyForecastItem {
  time: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  precipitationProbability: number;
  precipitation: number;
  weatherCode: number;
  cloudCover: number;
  windSpeed: number;
  windDirection: number;
  visibility?: number;
  uvIndex?: number;
  isDay: boolean;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  feelsLikeMax: number;
  feelsLikeMin: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSum: number;
  precipitationProbabilityMax: number;
  windSpeedMax: number;
  windGustsMax: number;
  windDirectionDominant: number;
}

export interface FullWeatherData {
  location: GeoLocation;
  current: CurrentWeatherSnapshot;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  fetchedAt: number; // Unix ms
  isCached: boolean;
  provider: string;
}

export interface BatchWeatherPoint {
  id: string;
  latitude: number;
  longitude: number;
  temperature: number;
  feelsLike: number;
  humidity: number;
  weatherCode: number;
  windSpeed: number;
  windDirection: number;
  precipitation: number;
  cloudCover: number;
  isDay: boolean;
  time: string;
  fetchedAt: number;
}

export interface RadarFrame {
  time: number; // Unix seconds
  path: string;
}

export interface RadarData {
  host: string;
  generated: number;
  past: RadarFrame[];
  nowcast: RadarFrame[];
}

export interface WeatherAlert {
  id: string;
  title: string;
  event: string;
  severity: 'Extreme' | 'Severe' | 'Moderate' | 'Minor' | 'Unknown';
  certainty: string;
  urgency: string;
  areaDesc: string;
  headline: string;
  description: string;
  instruction?: string;
  senderName: string;
  effective: string;
  expires: string;
  sourceUrl?: string;
  sourceName: string;
}

export interface CountryInfo {
  code: string;
  name: string;
  flag: string;
  capital: string;
  region: string;
  latitude: number;
  longitude: number;
  zoom: number;
  numericId?: string; // ISO 3166-1 numeric code for world-atlas TopoJSON
  cities: GeoLocation[];
}

export interface IndianStateInfo {
  code: string;
  name: string;
  type: 'State' | 'Union Territory';
  capital: string;
  region: string;
  latitude: number;
  longitude: number;
  zoom: number;
  cities: GeoLocation[];
}

export interface NotificationPrefs {
  enabled: boolean;
  rainExpected: boolean;
  severeAlerts: boolean;
  tempChange: boolean;
  heatwave: boolean;
  coldWave: boolean;
}
