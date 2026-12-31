import { useState } from 'react';
import {
  X,
  Heart,
  RefreshCw,
  Droplets,
  Wind,
  Gauge,
  Eye,
  Sun,
  Cloud,
  CloudRain,
  Sunrise,
  Sunset,
  Scale,
  ChevronDown,
  ChevronUp,
  Clock,
  Navigation,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { FullWeatherData, GeoLocation, TempUnit } from '../types/weather';
import {
  convertTemp,
  decodeWmoCode,
  degreesToCompass,
  formatDayName,
  formatHourLabel,
  formatLocalTime,
  formatRelativeTime,
  formatShortDate,
  formatTemp,
  formatWind,
  getTempColor,
  getUvLabel,
  getVisibilityKm,
} from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface CityDashboardProps {
  data: FullWeatherData | null;
  loading: boolean;
  error: string | null;
  unit: TempUnit;
  isFavourite: boolean;
  isInCompare: boolean;
  onClose: () => void;
  onRefresh: () => void;
  onToggleFavourite: (loc: GeoLocation) => void;
  onToggleCompare: (loc: GeoLocation) => void;
  onFlyToMap: (loc: GeoLocation) => void;
}

export function CityDashboard({
  data,
  loading,
  error,
  unit,
  isFavourite,
  isInCompare,
  onClose,
  onRefresh,
  onToggleFavourite,
  onToggleCompare,
  onFlyToMap,
}: CityDashboardProps) {
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  if (!loading && !error && !data) return null;

  const hourlyChartData =
    data?.hourly.slice(0, 18).map((h) => ({
      hour: formatHourLabel(h.time),
      temp: Number(convertTemp(h.temperature, unit).toFixed(1)),
      rain: h.precipitationProbability,
    })) ?? [];

  const today = data?.daily[0];
  const current = data?.current;
  const condition = current ? decodeWmoCode(current.weatherCode) : null;

  return (
    <div className="fixed inset-y-0 right-0 z-[1300] w-full sm:w-[440px] md:w-[470px] flex flex-col bg-white/95 dark:bg-[#09111f]/95 backdrop-blur-xl sm:border-l border-[var(--border-strong)] shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 px-4 pt-4 pb-3 border-b border-[var(--border-subtle)] shrink-0">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-[var(--text-primary)] truncate leading-tight">
            {data?.location.name || 'Loading location...'}
          </h2>
          {data && (
            <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
              {[data.location.admin1, data.location.country].filter(Boolean).join(', ')}
              <span className="font-mono-num ml-2 opacity-75">
                {data.location.latitude.toFixed(2)}°, {data.location.longitude.toFixed(2)}°
              </span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {data && (
            <>
              <button
                onClick={() => onFlyToMap(data.location)}
                className="p-2 rounded-xl hover:bg-slate-500/20 text-[var(--text-secondary)] hover:text-sky-400 transition-colors cursor-pointer"
                title="Center on map"
              >
                <Navigation className="w-4 h-4" />
              </button>
              <button
                onClick={() => onToggleCompare(data.location)}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  isInCompare
                    ? 'bg-sky-500/20 text-sky-400'
                    : 'hover:bg-slate-500/20 text-[var(--text-secondary)]'
                }`}
                title={isInCompare ? 'Remove from comparison' : 'Add to comparison'}
              >
                <Scale className="w-4 h-4" />
              </button>
              <button
                onClick={() => onToggleFavourite(data.location)}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  isFavourite
                    ? 'text-rose-400 bg-rose-500/15'
                    : 'hover:bg-slate-500/20 text-[var(--text-secondary)]'
                }`}
                title={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
              >
                <Heart className={`w-4 h-4 ${isFavourite ? 'fill-current' : ''}`} />
              </button>
            </>
          )}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 rounded-xl hover:bg-slate-500/20 text-[var(--text-secondary)] cursor-pointer disabled:opacity-50"
            title="Refresh weather"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-500/20 text-[var(--text-secondary)] cursor-pointer"
            aria-label="Close dashboard"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scroll px-4 py-4 space-y-4 pb-24 sm:pb-6">
        {loading && !data && (
          <div className="flex flex-col items-center justify-center py-20 text-[var(--text-muted)] gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
            <span className="text-sm">Fetching live weather data from Open-Meteo...</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/12 border border-rose-500/25 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-200">
              <div className="font-semibold mb-1">Could not load weather</div>
              <p className="opacity-85">{error}</p>
            </div>
          </div>
        )}

        {data && current && condition && (
          <>
            {/* Hero Temperature */}
            <div className="rounded-2xl p-4 surface-card flex items-center justify-between gap-4">
              <div>
                <div className="flex items-baseline gap-2">
                  <span
                    className="text-5xl font-bold font-mono-num tracking-tight"
                    style={{ color: getTempColor(current.temperature) }}
                  >
                    {Math.round(convertTemp(current.temperature, unit))}°
                  </span>
                  <span className="text-lg font-medium text-[var(--text-muted)]">{unit}</span>
                </div>
                <div className="text-sm font-medium text-[var(--text-primary)] mt-1">
                  {condition.label}
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5 flex items-center gap-3">
                  <span>Feels like {formatTemp(current.feelsLike, unit)}</span>
                  {today && (
                    <span className="font-mono-num">
                      H: {formatTemp(today.tempMax, unit)} · L: {formatTemp(today.tempMin, unit)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-16 h-16 rounded-2xl bg-sky-500/10 flex items-center justify-center">
                  <WeatherIcon code={current.weatherCode} isDay={current.isDay} className="w-10 h-10" />
                </div>
                <span className="text-[10px] text-[var(--text-muted)] font-mono-num">
                  {current.timezone}
                </span>
              </div>
            </div>

            {/* Freshness / provider disclosure */}
            <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] px-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Updated {formatRelativeTime(data.fetchedAt)} ({data.isCached ? 'cached' : 'fresh'})
              </span>
              <span>Source: Open-Meteo API</span>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <MetricCard
                icon={<Droplets className="w-4 h-4 text-sky-400" />}
                label="Humidity"
                value={`${current.humidity}%`}
                sub={`Cloud cover ${current.cloudCover}%`}
              />
              <MetricCard
                icon={<Wind className="w-4 h-4 text-emerald-400" />}
                label="Wind"
                value={formatWind(current.windSpeed, unit)}
                sub={`${degreesToCompass(current.windDirection)} · Gusts ${formatWind(current.windGusts, unit)}`}
              />
              <MetricCard
                icon={<Gauge className="w-4 h-4 text-amber-400" />}
                label="Pressure"
                value={`${Math.round(current.pressureMsl)} hPa`}
                sub={`Surface ${Math.round(current.surfacePressure)} hPa`}
              />
              <MetricCard
                icon={<Eye className="w-4 h-4 text-cyan-400" />}
                label="Visibility"
                value={getVisibilityKm(current.visibility)}
                sub="Forecast model estimate"
              />
              <MetricCard
                icon={<Sun className="w-4 h-4 text-orange-400" />}
                label="UV Index"
                value={current.uvIndex !== undefined ? current.uvIndex.toFixed(1) : 'N/A'}
                sub={current.uvIndex !== undefined ? getUvLabel(current.uvIndex) : 'Unavailable'}
              />
              <MetricCard
                icon={<CloudRain className="w-4 h-4 text-blue-400" />}
                label="Precipitation"
                value={`${current.precipitation.toFixed(1)} mm`}
                sub={`Rain ${current.rain.toFixed(1)} · Snow ${current.snowfall.toFixed(1)}`}
              />
            </div>

            {/* Sunrise / Sunset */}
            {today && (
              <div className="rounded-2xl p-3 surface-card flex items-center justify-around">
                <div className="flex items-center gap-2.5">
                  <Sunrise className="w-5 h-5 text-amber-400" />
                  <div>
                    <div className="text-[10px] text-[var(--text-muted)] uppercase">Sunrise</div>
                    <div className="text-sm font-semibold font-mono-num text-[var(--text-primary)]">
                      {formatLocalTime(today.sunrise)}
                    </div>
                  </div>
                </div>
                <div className="h-8 w-px bg-[var(--border-subtle)]" />
                <div className="flex items-center gap-2.5">
                  <Sunset className="w-5 h-5 text-orange-400" />
                  <div>
                    <div className="text-[10px] text-[var(--text-muted)] uppercase">Sunset</div>
                    <div className="text-sm font-semibold font-mono-num text-[var(--text-primary)]">
                      {formatLocalTime(today.sunset)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 24-Hour Forecast Cards */}
            <div>
              <div className="flex items-center justify-between mb-2 px-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Next 24 Hours (Prediction)
                </h3>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {data.hourly.map((h, i) => (
                  <div
                    key={h.time}
                    className={`shrink-0 w-[72px] rounded-2xl p-2.5 flex flex-col items-center gap-1.5 border ${
                      i === 0
                        ? 'bg-sky-500/15 border-sky-400/35'
                        : 'surface-card'
                    }`}
                  >
                    <span className="text-[10px] font-medium text-[var(--text-muted)]">
                      {i === 0 ? 'Now' : formatHourLabel(h.time)}
                    </span>
                    <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="w-5 h-5" />
                    <span className="text-sm font-bold font-mono-num text-[var(--text-primary)]">
                      {formatTemp(h.temperature, unit)}
                    </span>
                    <span className="text-[10px] text-sky-400 font-mono-num">
                      {h.precipitationProbability}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hourly Temperature Trend Chart */}
            <div className="rounded-2xl p-3 surface-card">
              <div className="text-[11px] font-semibold text-[var(--text-secondary)] mb-2">
                Temperature Trend (°{unit})
              </div>
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyChartData}>
                    <defs>
                      <linearGradient id="cityTempGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.38} />
                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis
                      dataKey="hour"
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      interval={3}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      width={30}
                      axisLine={false}
                      tickLine={false}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0d1626',
                        borderColor: 'rgba(148,163,184,0.2)',
                        borderRadius: '10px',
                        fontSize: '11px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="temp"
                      name={`Temp (°${unit})`}
                      stroke="#38bdf8"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#cityTempGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 7-Day Forecast */}
            <div>
              <div className="flex items-center justify-between mb-2 px-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  7-Day Forecast (Prediction)
                </h3>
              </div>
              <div className="rounded-2xl surface-card divide-y divide-[var(--border-subtle)] overflow-hidden">
                {data.daily.map((d, idx) => {
                  const isOpen = expandedDay === d.date;
                  const desc = decodeWmoCode(d.weatherCode).label;
                  return (
                    <div key={d.date}>
                      <button
                        onClick={() => setExpandedDay(isOpen ? null : d.date)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-sky-500/8 transition-colors cursor-pointer"
                      >
                        <div className="w-24 text-left">
                          <div className="text-xs font-semibold text-[var(--text-primary)]">
                            {formatDayName(d.date, idx)}
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)]">
                            {formatShortDate(d.date)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 w-16">
                          <WeatherIcon code={d.weatherCode} className="w-4 h-4" />
                          <span className="text-[10px] font-mono-num text-sky-400">
                            {d.precipitationProbabilityMax}%
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-mono-num text-xs">
                          <span className="text-[var(--text-muted)]">{formatTemp(d.tempMin, unit)}</span>
                          <span className="text-[var(--text-primary)] font-bold">
                            {formatTemp(d.tempMax, unit)}
                          </span>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[var(--text-muted)]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-3.5 pb-3 pt-1 bg-slate-500/5 text-xs grid grid-cols-2 gap-2 text-[var(--text-secondary)]">
                          <div className="col-span-2 text-[11px] font-medium text-[var(--text-primary)]">
                            {desc}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <CloudRain className="w-3.5 h-3.5 text-sky-400" />
                            <span>Precip: {d.precipitationSum.toFixed(1)} mm</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Wind className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Max: {formatWind(d.windSpeedMax, unit)}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Sun className="w-3.5 h-3.5 text-amber-400" />
                            <span>UV Max: {d.uvIndexMax.toFixed(1)}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Cloud className="w-3.5 h-3.5 text-slate-400" />
                            <span>Dir: {degreesToCompass(d.windDirectionDominant)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl p-3 surface-card">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
        {icon}
        {label}
      </div>
      <div className="text-base font-bold font-mono-num text-[var(--text-primary)]">{value}</div>
      <div className="text-[10px] text-[var(--text-muted)] mt-0.5 truncate">{sub}</div>
    </div>
  );
}
