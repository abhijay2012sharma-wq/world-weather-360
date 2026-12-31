import { useState } from 'react';
import { AlertTriangle, RefreshCw, ExternalLink, Info, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import type { WeatherAlert } from '../types/weather';

interface AlertsViewProps {
  alerts: WeatherAlert[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

const SEVERITY_STYLES: Record<WeatherAlert['severity'], string> = {
  Extreme: 'bg-rose-500/20 text-rose-400 border-rose-500/35',
  Severe: 'bg-orange-500/20 text-orange-400 border-orange-500/35',
  Moderate: 'bg-amber-500/20 text-amber-400 border-amber-500/35',
  Minor: 'bg-sky-500/20 text-sky-400 border-sky-500/35',
  Unknown: 'bg-slate-500/20 text-slate-300 border-slate-500/35',
};

export function AlertsView({ alerts, loading, error, onRefresh }: AlertsViewProps) {
  const [severityFilter, setSeverityFilter] = useState<'ALL' | WeatherAlert['severity']>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered =
    severityFilter === 'ALL'
      ? alerts
      : alerts.filter((a) => a.severity === severityFilter);

  return (
    <div className="h-full w-full overflow-y-auto custom-scroll pt-18 pb-24 px-3 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Official Weather Alert Centre
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Verified active warnings from NOAA / National Weather Service API. No fictional alerts.
            </p>
          </div>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="glass-panel px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 hover:text-sky-400 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Honest global coverage notice */}
        <div className="rounded-2xl bg-sky-500/8 border border-sky-500/20 p-3.5 flex items-start gap-2.5 text-[11px] text-[var(--text-secondary)]">
          <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Live public alert feeds currently stream from <strong>NOAA / NWS</strong> (United States &
            territories). For official warnings in India, Europe, or Japan, consult{' '}
            <a
              href="https://mausam.imd.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 underline"
            >
              IMD India
            </a>
            ,{' '}
            <a
              href="https://www.meteoalarm.org/"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 underline"
            >
              MeteoAlarm Europe
            </a>
            , or{' '}
            <a
              href="https://severeweather.wmo.int/"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 underline"
            >
              WMO Severe Weather Centre
            </a>
            .
          </p>
        </div>

        {/* Severity Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'Extreme', 'Severe', 'Moderate', 'Minor'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                severityFilter === sev
                  ? 'bg-sky-500 text-slate-950'
                  : 'glass-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {sev}
              {sev === 'ALL' ? ` (${alerts.length})` : ''}
            </button>
          ))}
        </div>

        {loading && alerts.length === 0 && (
          <div className="py-16 flex flex-col items-center gap-3 text-[var(--text-muted)]">
            <Loader2 className="w-7 h-7 animate-spin text-sky-400" />
            <span className="text-xs">Loading active official weather warnings...</span>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-rose-500/12 border border-rose-500/25 p-4 text-xs text-rose-300">
            {error}
          </div>
        )}

        {!loading && filtered.length === 0 && !error && (
          <div className="rounded-2xl surface-card p-8 text-center text-xs text-[var(--text-muted)]">
            No active {severityFilter === 'ALL' ? '' : severityFilter.toLowerCase()} warnings returned.
          </div>
        )}

        <div className="space-y-2.5">
          {filtered.map((alert) => {
            const isOpen = expandedId === alert.id;
            return (
              <div
                key={alert.id}
                className="rounded-2xl surface-card overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setExpandedId(isOpen ? null : alert.id)}
                  className="w-full p-4 text-left flex items-start justify-between gap-3 hover:bg-sky-500/5 cursor-pointer"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${SEVERITY_STYLES[alert.severity]}`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                        {alert.event}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {alert.headline || alert.title}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] line-clamp-1">
                      {alert.areaDesc}
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-[var(--border-subtle)] space-y-2.5 text-xs text-[var(--text-secondary)]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-[var(--text-muted)]">Authority:</span>{' '}
                        {alert.senderName}
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)]">Expires:</span>{' '}
                        {alert.expires ? new Date(alert.expires).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                    <p className="whitespace-pre-line leading-relaxed text-[11px]">
                      {alert.description}
                    </p>
                    {alert.instruction && (
                      <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-[11px] text-amber-200">
                        <div className="font-semibold mb-1">Safety Instructions</div>
                        {alert.instruction}
                      </div>
                    )}
                    {alert.sourceUrl && (
                      <a
                        href={alert.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400 hover:underline"
                      >
                        Official Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
