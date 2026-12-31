import { X, Sun, Moon, Bell, Shield, KeyRound, Database, Smartphone } from 'lucide-react';
import type { NotificationPrefs, TempUnit } from '../types/weather';
import { isGoogleMapsConfigured } from '../services/googleMapsLoader';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  unit: TempUnit;
  onChangeUnit: (u: TempUnit) => void;
  theme: 'dark' | 'light';
  onChangeTheme: (t: 'dark' | 'light') => void;
  notifications: NotificationPrefs;
  onChangeNotifications: (prefs: NotificationPrefs) => void;
}

export function SettingsModal({
  open,
  onClose,
  unit,
  onChangeUnit,
  theme,
  onChangeTheme,
  notifications,
  onChangeNotifications,
}: SettingsModalProps) {
  if (!open) return null;

  const gmConfigured = isGoogleMapsConfigured();

  const toggleNotif = (key: keyof NotificationPrefs) => {
    onChangeNotifications({ ...notifications, [key]: !notifications[key] });
  };

  return (
    <div className="fixed inset-0 z-[1500] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-panel rounded-3xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">Settings & Platform</h2>
            <p className="text-[11px] text-[var(--text-muted)]">WORLD WEATHER 360 Configuration</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-500/20 text-[var(--text-secondary)] cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto custom-scroll p-5 space-y-5">
          {/* Units & Theme */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl surface-card p-3.5">
              <div className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">
                Temperature Unit
              </div>
              <div className="flex gap-1.5">
                {(['C', 'F'] as TempUnit[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => onChangeUnit(u)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-bold font-mono-num cursor-pointer transition-colors ${
                      unit === u
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-500/15 text-[var(--text-secondary)]'
                    }`}
                  >
                    °{u}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl surface-card p-3.5">
              <div className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">Theme</div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => onChangeTheme('dark')}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-500/15 text-[var(--text-secondary)]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" /> Dark
                </button>
                <button
                  onClick={() => onChangeTheme('light')}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                    theme === 'light'
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-500/15 text-[var(--text-secondary)]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Light
                </button>
              </div>
            </div>
          </div>

          {/* Google Maps Setup Status */}
          <div className="rounded-2xl surface-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                <KeyRound className="w-4 h-4 text-sky-400" />
                Google Maps Platform Integration
              </div>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  gmConfigured
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                {gmConfigured ? 'Key Active' : 'Fallback Active'}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {gmConfigured
                ? 'VITE_GOOGLE_MAPS_API_KEY is detected. Google Maps JavaScript API is enabled with dark styling and GeoJSON boundaries.'
                : 'No Google Maps API key is set yet, so the interactive Leaflet/CARTO/Esri map is running seamlessly. Add VITE_GOOGLE_MAPS_API_KEY in .env to switch to genuine Google Maps Platform.'}
            </p>
          </div>

          {/* Notification Preferences */}
          <div className="rounded-2xl surface-card p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
              <Bell className="w-4 h-4 text-sky-400" />
              Weather Notification Preferences
            </div>
            <p className="text-[10px] text-[var(--text-muted)]">
              Stored locally in Guest Mode. Push notifications require PWA install + backend push service.
            </p>
            {(
              [
                ['rainExpected', 'Rain expected nearby'],
                ['severeAlerts', 'Severe weather warnings'],
                ['tempChange', 'Significant temperature shift'],
                ['heatwave', 'Heatwave advisory'],
                ['coldWave', 'Cold wave advisory'],
              ] as Array<[keyof NotificationPrefs, string]>
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between text-xs cursor-pointer py-0.5">
                <span className="text-[var(--text-secondary)]">{label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(notifications[key])}
                  onChange={() => toggleNotif(key)}
                  className="accent-sky-400 w-4 h-4 rounded"
                />
              </label>
            ))}
          </div>

          {/* Data Sources & Privacy */}
          <div className="rounded-2xl surface-card p-4 space-y-2 text-[11px] text-[var(--text-muted)] leading-relaxed">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
              <Database className="w-4 h-4 text-sky-400" />
              Verified Data Sources
            </div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Weather & Forecasts: Open-Meteo API (real model data, 10m cache TTL)</li>
              <li>Geocoding Search: Open-Meteo Geocoding API & OpenStreetMap Nominatim</li>
              <li>Precipitation Radar: RainViewer Live Radar Tiles</li>
              <li>Active Severe Alerts: NOAA / National Weather Service API (US & Territories)</li>
              <li>Country Boundaries: Natural Earth 110m GeoJSON via world-atlas</li>
            </ul>
            <div className="flex items-center gap-1.5 pt-1 text-[10px] text-emerald-400">
              <Shield className="w-3.5 h-3.5" />
              Location is only accessed when you tap the location button and grant browser permission.
            </div>
            <div className="flex items-center gap-1.5 pt-0.5 text-[10px] text-sky-400">
              <Smartphone className="w-3.5 h-3.5" />
              Installable PWA · Flutter Android & iOS roadmap included in README.md
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
