import { useEffect, useState } from 'react';
import { Heart, Trash2, MapPin, Droplets, Wind, Plus, Navigation } from 'lucide-react';
import type { BatchWeatherPoint, GeoLocation, TempUnit } from '../types/weather';
import { fetchBatchCurrentWeather } from '../services/weatherService';
import { decodeWmoCode, formatTemp, formatWind, getTempColor } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import { GLOBAL_CITIES } from '../data/worldLocations';

interface FavouritesViewProps {
  favourites: GeoLocation[];
  unit: TempUnit;
  onSelectLocation: (loc: GeoLocation) => void;
  onRemoveFavourite: (id: string) => void;
  onAddFavourite: (loc: GeoLocation) => void;
  onJumpToMap: (lat: number, lon: number, zoom: number) => void;
}

export function FavouritesView({
  favourites,
  unit,
  onSelectLocation,
  onRemoveFavourite,
  onAddFavourite,
  onJumpToMap,
}: FavouritesViewProps) {
  const [weatherMap, setWeatherMap] = useState<Map<string, BatchWeatherPoint>>(new Map());

  useEffect(() => {
    if (favourites.length === 0) return;
    let cancelled = false;
    fetchBatchCurrentWeather(
      favourites,
      `favs_${favourites.map((f) => f.id).join('_')}`
    )
      .then((pts) => {
        if (cancelled) return;
        const m = new Map<string, BatchWeatherPoint>();
        pts.forEach((p) => m.set(p.id, p));
        setWeatherMap(m);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [favourites]);

  const suggestions = GLOBAL_CITIES.filter(
    (c) => !favourites.some((f) => f.id === c.id)
  ).slice(0, 5);

  return (
    <div className="h-full w-full overflow-y-auto custom-scroll pt-18 pb-24 px-3 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-5">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-400 fill-rose-400/30" />
            Favourite Locations
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Saved locally in Guest Mode. Live temperatures fetched from Open-Meteo.
          </p>
        </div>

        {favourites.length === 0 ? (
          <div className="rounded-3xl surface-card p-10 text-center space-y-2">
            <MapPin className="w-8 h-8 text-sky-400 mx-auto" />
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              No favourites saved yet
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Tap the heart icon on any city dashboard or add a city below.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {favourites.map((loc) => {
              const w = weatherMap.get(loc.id);
              return (
                <div
                  key={loc.id}
                  className="rounded-2xl surface-card p-4 flex flex-col justify-between gap-3 hover:border-sky-400/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => onSelectLocation(loc)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-[var(--text-primary)] truncate">
                          {loc.name}
                        </span>
                        {loc.label && (
                          <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-400">
                            {loc.label}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate">
                        {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                      </div>
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onJumpToMap(loc.latitude, loc.longitude, 9)}
                        className="p-1.5 rounded-lg hover:bg-slate-500/20 text-[var(--text-muted)] hover:text-sky-400 cursor-pointer"
                        title="Show on map"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onRemoveFavourite(loc.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-500/15 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                        title="Remove favourite"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectLocation(loc)}
                    className="flex items-end justify-between cursor-pointer"
                  >
                    <div>
                      <span
                        className="text-3xl font-bold font-mono-num"
                        style={{ color: w ? getTempColor(w.temperature) : undefined }}
                      >
                        {w ? formatTemp(w.temperature, unit) : '--'}
                      </span>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {w ? decodeWmoCode(w.weatherCode).label : 'Loading...'}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {w && <WeatherIcon code={w.weatherCode} isDay={w.isDay} className="w-8 h-8" />}
                      {w && (
                        <div className="flex items-center gap-2.5 text-[10px] font-mono-num text-[var(--text-muted)]">
                          <span className="flex items-center gap-0.5">
                            <Droplets className="w-3 h-3 text-sky-400" />
                            {w.humidity}%
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Wind className="w-3 h-3 text-emerald-400" />
                            {formatWind(w.windSpeed, unit)}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="rounded-2xl surface-card p-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Add Popular Global Locations
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onAddFavourite(c)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> {c.name}, {c.countryCode}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
