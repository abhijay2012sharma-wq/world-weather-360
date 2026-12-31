import { useEffect, useState } from 'react';
import {
  MapPin,
  ArrowLeft,
  Navigation,
  Droplets,
  Wind,
  Loader2,
  Info,
  Search,
} from 'lucide-react';
import type {
  BatchWeatherPoint,
  CountryInfo,
  GeoLocation,
  IndianStateInfo,
  TempUnit,
} from '../types/weather';
import { COUNTRIES, INDIA_STATES_AND_UTS } from '../data/worldLocations';
import { fetchBatchCurrentWeather } from '../services/weatherService';
import { decodeWmoCode, formatTemp, formatWind, getTempColor } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface ExploreViewProps {
  unit: TempUnit;
  onSelectLocation: (loc: GeoLocation) => void;
  onJumpToMap: (lat: number, lon: number, zoom: number) => void;
}

export function ExploreView({ unit, onSelectLocation, onJumpToMap }: ExploreViewProps) {
  const [section, setSection] = useState<'india' | 'countries'>('india');
  const [filter, setFilter] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryInfo | null>(null);
  const [selectedState, setSelectedState] = useState<IndianStateInfo | null>(null);
  const [stationWeather, setStationWeather] = useState<Map<string, BatchWeatherPoint>>(new Map());
  const [loadingStations, setLoadingStations] = useState(false);

  const loadStations = async (cities: GeoLocation[], cacheKey: string) => {
    setLoadingStations(true);
    try {
      const data = await fetchBatchCurrentWeather(cities, cacheKey);
      const map = new Map<string, BatchWeatherPoint>();
      data.forEach((p) => map.set(p.id, p));
      setStationWeather(map);
    } catch {
      // Errors handled gracefully via empty values
    } finally {
      setLoadingStations(false);
    }
  };

  useEffect(() => {
    if (selectedState) {
      loadStations(selectedState.cities, `in_state_${selectedState.code}`);
    } else if (selectedCountry) {
      loadStations(selectedCountry.cities, `country_${selectedCountry.code}`);
    }
  }, [selectedState, selectedCountry]);

  const filteredStates = INDIA_STATES_AND_UTS.filter(
    (s) =>
      s.name.toLowerCase().includes(filter.toLowerCase()) ||
      s.capital.toLowerCase().includes(filter.toLowerCase()) ||
      s.cities.some((c) => c.name.toLowerCase().includes(filter.toLowerCase()))
  );

  const filteredCountries = COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(filter.toLowerCase()) ||
      c.capital.toLowerCase().includes(filter.toLowerCase()) ||
      c.region.toLowerCase().includes(filter.toLowerCase())
  );

  // Detail view for a selected Indian state / UT or Country
  if (selectedState || selectedCountry) {
    const title = selectedState ? selectedState.name : selectedCountry!.name;
    const subtitle = selectedState
      ? `India · ${selectedState.type} · Capital: ${selectedState.capital}`
      : `${selectedCountry!.flag} ${selectedCountry!.region} · Capital: ${selectedCountry!.capital}`;
    const cities = selectedState ? selectedState.cities : selectedCountry!.cities;
    const center = selectedState
      ? { lat: selectedState.latitude, lon: selectedState.longitude, zoom: selectedState.zoom }
      : { lat: selectedCountry!.latitude, lon: selectedCountry!.longitude, zoom: selectedCountry!.zoom };

    const loaded = cities
      .map((c) => ({ city: c, w: stationWeather.get(c.id) }))
      .filter((x): x is { city: GeoLocation; w: BatchWeatherPoint } => Boolean(x.w));
    const maxPt =
      loaded.length > 0 ? loaded.reduce((a, b) => (a.w.temperature >= b.w.temperature ? a : b)) : null;
    const minPt =
      loaded.length > 0 ? loaded.reduce((a, b) => (a.w.temperature <= b.w.temperature ? a : b)) : null;

    return (
      <div className="h-full w-full overflow-y-auto custom-scroll pt-18 pb-24 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => {
                setSelectedState(null);
                setSelectedCountry(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Explore
            </button>
            <button
              onClick={() => onJumpToMap(center.lat, center.lon, center.zoom)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 text-sky-400 text-xs font-semibold hover:bg-sky-500/25 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" /> View on World Map
            </button>
          </div>

          <div className="rounded-3xl surface-card p-5">
            <h1 className="text-xl font-bold text-[var(--text-primary)]">{title}</h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>

            {maxPt && minPt && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="rounded-2xl bg-orange-500/10 border border-orange-500/20 p-3">
                  <div className="text-[10px] uppercase font-semibold text-orange-400">
                    Highest Among Sampled Cities
                  </div>
                  <div className="text-lg font-bold font-mono-num text-[var(--text-primary)] mt-0.5">
                    {formatTemp(maxPt.w.temperature, unit)}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">{maxPt.city.name}</div>
                </div>
                <div className="rounded-2xl bg-sky-500/10 border border-sky-500/20 p-3">
                  <div className="text-[10px] uppercase font-semibold text-sky-400">
                    Lowest Among Sampled Cities
                  </div>
                  <div className="text-lg font-bold font-mono-num text-[var(--text-primary)] mt-0.5">
                    {formatTemp(minPt.w.temperature, unit)}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">{minPt.city.name}</div>
                </div>
              </div>
            )}
          </div>

          {loadingStations && loaded.length === 0 ? (
            <div className="py-12 flex justify-center text-sky-400">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {cities.map((city) => {
                const w = stationWeather.get(city.id);
                return (
                  <button
                    key={city.id}
                    onClick={() => onSelectLocation(city)}
                    className="rounded-2xl surface-card p-4 text-left hover:border-sky-400/50 transition-all cursor-pointer flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[var(--text-primary)]">
                          {city.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {w ? decodeWmoCode(w.weatherCode).label : 'Loading live data...'}
                        </div>
                      </div>
                      {w && <WeatherIcon code={w.weatherCode} isDay={w.isDay} className="w-7 h-7" />}
                    </div>

                    <div className="flex items-end justify-between">
                      <span
                        className="text-2xl font-bold font-mono-num"
                        style={{ color: w ? getTempColor(w.temperature) : undefined }}
                      >
                        {w ? formatTemp(w.temperature, unit) : '--'}
                      </span>
                      {w && (
                        <div className="flex items-center gap-3 text-[10px] text-[var(--text-muted)] font-mono-num">
                          <span className="flex items-center gap-1">
                            <Droplets className="w-3 h-3 text-sky-400" />
                            {w.humidity}%
                          </span>
                          <span className="flex items-center gap-1">
                            <Wind className="w-3 h-3 text-emerald-400" />
                            {formatWind(w.windSpeed, unit)}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Honest methodological disclosure */}
          <div className="rounded-2xl bg-sky-500/8 border border-sky-500/20 p-3.5 flex items-start gap-2.5 text-[11px] text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Temperatures shown are live Open-Meteo model values for each listed city. High/low
              summaries reflect only the sampled cities above — they are not presented as
              spatially weighted national or state meteorological averages.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-y-auto custom-scroll pt-18 pb-24 px-3 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              Explore Countries & States
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              All 28 Indian states & 8 union territories plus global country dashboards.
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-1 flex items-center gap-1 self-start">
            <button
              onClick={() => setSection('india')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                section === 'india'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              India (28+8)
            </button>
            <button
              onClick={() => setSection('countries')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                section === 'countries'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              World Countries
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="glass-panel rounded-2xl px-3.5 py-2.5 flex items-center gap-2 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={
              section === 'india'
                ? 'Filter state, UT, or city (e.g. Madhya Pradesh)...'
                : 'Filter country or capital...'
            }
            className="w-full bg-transparent outline-none text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        {section === 'india' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredStates.map((st) => (
              <button
                key={st.code}
                onClick={() => setSelectedState(st)}
                className="rounded-2xl surface-card p-4 text-left hover:border-sky-400/50 transition-all cursor-pointer flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">{st.name}</span>
                  <span
                    className={`text-[9px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                      st.type === 'State'
                        ? 'bg-sky-500/12 text-sky-400'
                        : 'bg-amber-500/12 text-amber-400'
                    }`}
                  >
                    {st.type === 'State' ? 'State' : 'UT'}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-sky-400" />
                  Capital: {st.capital} · {st.region}
                </div>
                <div className="text-[10px] text-[var(--text-secondary)] truncate">
                  {st.cities.map((c) => c.name).join(' · ')}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCountries.map((country) => (
              <button
                key={country.code}
                onClick={() => setSelectedCountry(country)}
                className="rounded-2xl surface-card p-4 text-left hover:border-sky-400/50 transition-all cursor-pointer flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{country.flag}</span>
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {country.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)]">{country.region}</span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Capital: {country.capital}
                </div>
                <div className="text-[10px] text-[var(--text-secondary)] truncate">
                  {country.cities.map((c) => c.name).join(' · ')}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
