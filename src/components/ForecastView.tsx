import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Scale, X, Plus, Droplets, Wind, Thermometer, Loader2 } from 'lucide-react';
import type { FullWeatherData, GeoLocation, TempUnit } from '../types/weather';
import { fetchFullWeather } from '../services/weatherService';
import {
  convertTemp,
  decodeWmoCode,
  formatDayName,
  formatHourLabel,
  formatShortDate,
  formatTemp,
  formatWind,
  getTempColor,
} from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';
import { GLOBAL_CITIES } from '../data/worldLocations';

interface ForecastViewProps {
  activeWeather: FullWeatherData | null;
  unit: TempUnit;
  compareList: GeoLocation[];
  onToggleCompare: (loc: GeoLocation) => void;
  onSelectLocation: (loc: GeoLocation) => void;
}

const COMPARE_COLORS = ['#38bdf8', '#f97316', '#10b981', '#eab308', '#f43f5e'];

export function ForecastView({
  activeWeather,
  unit,
  compareList,
  onToggleCompare,
  onSelectLocation,
}: ForecastViewProps) {
  const [subTab, setSubTab] = useState<'analytics' | 'compare'>('analytics');
  const [compareData, setCompareData] = useState<Map<string, FullWeatherData>>(new Map());
  const [loadingCompare, setLoadingCompare] = useState(false);

  useEffect(() => {
    if (subTab !== 'compare' || compareList.length === 0) return;
    let cancelled = false;
    setLoadingCompare(true);

    Promise.all(
      compareList.map((loc) =>
        fetchFullWeather(loc).then((d) => [loc.id, d] as const).catch(() => null)
      )
    ).then((entries) => {
      if (cancelled) return;
      const next = new Map<string, FullWeatherData>();
      entries.forEach((e) => {
        if (e) next.set(e[0], e[1]);
      });
      setCompareData(next);
      setLoadingCompare(false);
    });

    return () => {
      cancelled = true;
    };
  }, [subTab, compareList]);

  const hourlyData =
    activeWeather?.hourly.map((h) => ({
      hour: formatHourLabel(h.time),
      temp: Number(convertTemp(h.temperature, unit).toFixed(1)),
      feelsLike: Number(convertTemp(h.feelsLike, unit).toFixed(1)),
      rainProb: h.precipitationProbability,
      humidity: h.humidity,
      wind: Number(h.windSpeed.toFixed(1)),
    })) ?? [];

  const dailyData =
    activeWeather?.daily.map((d, idx) => ({
      day: formatDayName(d.date, idx),
      max: Number(convertTemp(d.tempMax, unit).toFixed(1)),
      min: Number(convertTemp(d.tempMin, unit).toFixed(1)),
      rain: Number(d.precipitationSum.toFixed(1)),
    })) ?? [];

  // Build aligned 7-day max temp chart for comparison
  const compareChartData = (() => {
    const first = compareList.map((l) => compareData.get(l.id)).find(Boolean);
    if (!first) return [];
    return first.daily.map((d, idx) => {
      const row: Record<string, string | number> = { day: formatDayName(d.date, idx) };
      compareList.forEach((loc) => {
        const w = compareData.get(loc.id);
        if (w?.daily[idx]) {
          row[loc.name] = Number(convertTemp(w.daily[idx].tempMax, unit).toFixed(1));
        }
      });
      return row;
    });
  })();

  const availableQuickAdds = GLOBAL_CITIES.filter(
    (c) => !compareList.some((x) => x.id === c.id)
  ).slice(0, 6);

  return (
    <div className="h-full w-full overflow-y-auto custom-scroll pt-18 pb-24 px-3 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header & Sub-tab Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              Forecast & Weather Analytics
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              {activeWeather
                ? `Active location: ${activeWeather.location.name}, ${activeWeather.location.country} · Predictions via Open-Meteo`
                : 'Select any city on the map or via search to inspect detailed analytics.'}
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-1 flex items-center gap-1 self-start">
            <button
              onClick={() => setSubTab('analytics')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                subTab === 'analytics'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Forecast & Charts
            </button>
            <button
              onClick={() => setSubTab('compare')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                subTab === 'compare'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              Compare ({compareList.length}/5)
            </button>
          </div>
        </div>

        {subTab === 'analytics' && activeWeather && (
          <div className="space-y-4">
            {/* Summary strip */}
            <div className="rounded-3xl surface-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-sky-500/12 flex items-center justify-center">
                  <WeatherIcon
                    code={activeWeather.current.weatherCode}
                    isDay={activeWeather.current.isDay}
                    className="w-9 h-9"
                  />
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span
                      className="text-3xl font-bold font-mono-num"
                      style={{ color: getTempColor(activeWeather.current.temperature) }}
                    >
                      {formatTemp(activeWeather.current.temperature, unit)}
                    </span>
                    <span className="text-sm font-medium text-[var(--text-secondary)]">
                      {decodeWmoCode(activeWeather.current.weatherCode).label}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">
                    Feels like {formatTemp(activeWeather.current.feelsLike, unit)} · Humidity{' '}
                    {activeWeather.current.humidity}% · Wind{' '}
                    {formatWind(activeWeather.current.windSpeed, unit)}
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSelectLocation(activeWeather.location)}
                className="px-3.5 py-2 rounded-xl bg-sky-500/15 text-sky-400 text-xs font-semibold hover:bg-sky-500/25 transition-colors cursor-pointer"
              >
                Open Full City Dashboard
              </button>
            </div>

            {/* Hourly Temperature & Feels-Like Chart */}
            <div className="rounded-3xl surface-card p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                <Thermometer className="w-4 h-4 text-sky-400" />
                24-Hour Temperature vs Feels-Like (°{unit})
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyData}>
                    <defs>
                      <linearGradient id="fcTemp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#94a3b8' }} interval={2} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} width={34} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0d1626',
                        borderColor: 'rgba(148,163,184,0.2)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Area
                      type="monotone"
                      dataKey="temp"
                      name={`Temperature (°${unit})`}
                      stroke="#38bdf8"
                      fill="url(#fcTemp)"
                      strokeWidth={2.2}
                    />
                    <Line
                      type="monotone"
                      dataKey="feelsLike"
                      name={`Feels Like (°${unit})`}
                      stroke="#f97316"
                      strokeDasharray="4 4"
                      strokeWidth={2}
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Rainfall & Humidity + Wind Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-3xl surface-card p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                  <Droplets className="w-4 h-4 text-blue-400" />
                  24-Hour Rain Probability (%)
                </div>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                      <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#94a3b8' }} interval={3} />
                      <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} width={32} domain={[0, 100]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0d1626',
                          borderColor: 'rgba(148,163,184,0.2)',
                          borderRadius: '12px',
                          fontSize: '11px',
                        }}
                      />
                      <Bar dataKey="rainProb" name="Rain %" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-3xl surface-card p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                  <Wind className="w-4 h-4 text-emerald-400" />
                  Humidity (%) & Wind Speed (km/h)
                </div>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={hourlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                      <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#94a3b8' }} interval={3} />
                      <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} width={32} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0d1626',
                          borderColor: 'rgba(148,163,184,0.2)',
                          borderRadius: '12px',
                          fontSize: '11px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line type="monotone" dataKey="humidity" name="Humidity %" stroke="#10b981" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="wind" name="Wind km/h" stroke="#eab308" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* 7-Day High/Low Range Chart */}
            <div className="rounded-3xl surface-card p-4 sm:p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                7-Day Forecast High / Low (°{unit}) & Precipitation (mm)
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} width={34} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0d1626',
                        borderColor: 'rgba(148,163,184,0.2)',
                        borderRadius: '12px',
                        fontSize: '11px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="max" name={`Max (°${unit})`} fill="#f97316" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="min" name={`Min (°${unit})`} fill="#38bdf8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-7 gap-2">
                {activeWeather.daily.map((d, i) => (
                  <div key={d.date} className="rounded-xl bg-slate-500/8 p-2 text-center">
                    <div className="text-[10px] font-semibold text-[var(--text-primary)]">
                      {formatDayName(d.date, i)}
                    </div>
                    <div className="text-[9px] text-[var(--text-muted)] mb-1">
                      {formatShortDate(d.date)}
                    </div>
                    <div className="flex justify-center my-1">
                      <WeatherIcon code={d.weatherCode} className="w-5 h-5" />
                    </div>
                    <div className="font-mono-num text-[11px] font-bold text-[var(--text-primary)]">
                      {formatTemp(d.tempMax, unit)}
                    </div>
                    <div className="font-mono-num text-[10px] text-[var(--text-muted)]">
                      {formatTemp(d.tempMin, unit)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {subTab === 'compare' && (
          <div className="space-y-4">
            {/* Active compared chips */}
            <div className="rounded-3xl surface-card p-4 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Comparing up to 5 locations
              </div>
              <div className="flex flex-wrap gap-2">
                {compareList.map((loc, idx) => (
                  <span
                    key={loc.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-500/12 border border-[var(--border-strong)]"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: COMPARE_COLORS[idx % COMPARE_COLORS.length] }}
                    />
                    {loc.name}
                    <button
                      onClick={() => onToggleCompare(loc)}
                      className="text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
                {compareList.length === 0 && (
                  <span className="text-xs text-[var(--text-muted)]">
                    No locations added yet. Pick cities below to compare.
                  </span>
                )}
              </div>

              {compareList.length < 5 && (
                <div className="pt-2 border-t border-[var(--border-subtle)]">
                  <div className="text-[10px] text-[var(--text-muted)] uppercase mb-2">
                    Quick add cities
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {availableQuickAdds.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => onToggleCompare(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {loadingCompare && (
              <div className="py-12 flex justify-center text-sky-400">
                <Loader2 className="w-7 h-7 animate-spin" />
              </div>
            )}

            {!loadingCompare && compareList.length > 0 && (
              <>
                <div className="rounded-3xl surface-card overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] uppercase text-[10px]">
                        <th className="px-4 py-3">Location</th>
                        <th className="px-3 py-3">Current</th>
                        <th className="px-3 py-3">Feels Like</th>
                        <th className="px-3 py-3">Today H / L</th>
                        <th className="px-3 py-3">Humidity</th>
                        <th className="px-3 py-3">Wind</th>
                        <th className="px-3 py-3">Rain Prob</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {compareList.map((loc) => {
                        const d = compareData.get(loc.id);
                        return (
                          <tr key={loc.id} className="hover:bg-sky-500/5">
                            <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                              <button
                                onClick={() => onSelectLocation(loc)}
                                className="hover:text-sky-400 cursor-pointer text-left"
                              >
                                {loc.name}
                                <div className="text-[10px] font-normal text-[var(--text-muted)]">
                                  {loc.country}
                                </div>
                              </button>
                            </td>
                            <td className="px-3 py-3 font-mono-num font-bold text-sm">
                              {d ? formatTemp(d.current.temperature, unit) : '--'}
                            </td>
                            <td className="px-3 py-3 font-mono-num text-[var(--text-secondary)]">
                              {d ? formatTemp(d.current.feelsLike, unit) : '--'}
                            </td>
                            <td className="px-3 py-3 font-mono-num text-[var(--text-secondary)]">
                              {d?.daily[0]
                                ? `${formatTemp(d.daily[0].tempMax, unit)} / ${formatTemp(d.daily[0].tempMin, unit)}`
                                : '--'}
                            </td>
                            <td className="px-3 py-3 font-mono-num">
                              {d ? `${d.current.humidity}%` : '--'}
                            </td>
                            <td className="px-3 py-3 font-mono-num">
                              {d ? formatWind(d.current.windSpeed, unit) : '--'}
                            </td>
                            <td className="px-3 py-3 font-mono-num text-sky-400">
                              {d?.daily[0] ? `${d.daily[0].precipitationProbabilityMax}%` : '--'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {compareChartData.length > 0 && (
                  <div className="rounded-3xl surface-card p-4 sm:p-5">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                      7-Day Predicted High Temperature Comparison (°{unit})
                    </div>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={compareChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                          <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                          <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} width={34} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#0d1626',
                              borderColor: 'rgba(148,163,184,0.2)',
                              borderRadius: '12px',
                              fontSize: '11px',
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: '11px' }} />
                          {compareList.map((loc, idx) => (
                            <Line
                              key={loc.id}
                              type="monotone"
                              dataKey={loc.name}
                              stroke={COMPARE_COLORS[idx % COMPARE_COLORS.length]}
                              strokeWidth={2.5}
                              dot={{ r: 3 }}
                            />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
