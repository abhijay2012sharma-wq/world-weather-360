import { useEffect, useRef, useState } from 'react';
import {
  Search,
  LocateFixed,
  Settings,
  Sun,
  Moon,
  X,
  MapPin,
  Loader2,
  Globe2,
} from 'lucide-react';
import type { GeoLocation, TempUnit } from '../types/weather';
import { searchLocations } from '../services/geocodingService';

interface TopBarProps {
  unit: TempUnit;
  onToggleUnit: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onSelectLocation: (loc: GeoLocation) => void;
  onRequestUserLocation: () => void;
  locating: boolean;
  onOpenSettings: () => void;
  onGoHome: () => void;
}

export function TopBar({
  unit,
  onToggleUnit,
  theme,
  onToggleTheme,
  onSelectLocation,
  onRequestUserLocation,
  locating,
  onOpenSettings,
  onGoHome,
}: TopBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setSearchError(null);
      try {
        const res = await searchLocations(trimmed, controller.signal);
        setResults(res);
        setOpen(true);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setSearchError('Unable to reach search service');
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSelect = (loc: GeoLocation) => {
    onSelectLocation(loc);
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-[1000] px-3 pt-2.5 sm:px-4 pt-safe pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-3 pointer-events-auto">
        {/* Brand Logo */}
        <button
          id="btn-home-logo"
          onClick={onGoHome}
          className="glass-panel flex items-center gap-2 px-3 py-2 rounded-2xl shrink-0 hover:border-sky-400/40 transition-colors cursor-pointer"
          aria-label="WORLD WEATHER 360 Home"
        >
          <div className="w-7 h-7 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
            <Globe2 className="w-4 h-4 text-sky-400" />
          </div>
          <div className="hidden md:flex flex-col leading-none text-left">
            <span className="text-[12px] font-extrabold tracking-wide text-[var(--text-primary)]">
              WORLD WEATHER <span className="text-sky-400">360</span>
            </span>
            <span className="text-[9px] text-[var(--text-muted)] tracking-wider uppercase mt-0.5">
              Global Monitor
            </span>
          </div>
        </button>

        {/* Global Search Bar */}
        <div ref={containerRef} className="relative flex-1 max-w-xl">
          <div className="glass-panel flex items-center gap-2 px-3 py-2 rounded-2xl focus-within:border-sky-400/60 transition-colors">
            <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <input
              id="global-search-input"
              type="text"
              value={query}
              onFocus={() => results.length > 0 && setOpen(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city, state, country..."
              className="w-full bg-transparent outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              autoComplete="off"
            />
            {loading && <Loader2 className="w-4 h-4 text-sky-400 animate-spin shrink-0" />}
            {query && !loading && (
              <button
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  setOpen(false);
                }}
                className="p-0.5 rounded-full hover:bg-slate-500/20 text-[var(--text-muted)] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {open && (results.length > 0 || searchError) && (
            <div className="glass-panel absolute top-full mt-2 left-0 right-0 rounded-2xl overflow-hidden max-h-80 overflow-y-auto custom-scroll z-[1100]">
              {searchError && (
                <div className="px-4 py-3 text-xs text-rose-400">{searchError}</div>
              )}
              {results.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => handleSelect(loc)}
                  className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-sky-500/12 text-left border-b border-[var(--border-subtle)] last:border-b-0 transition-colors cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {loc.name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                    </div>
                  </div>
                  <span className="font-mono-num text-[10px] text-[var(--text-muted)] shrink-0">
                    {loc.latitude.toFixed(1)}°, {loc.longitude.toFixed(1)}°
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            id="btn-current-location"
            onClick={onRequestUserLocation}
            disabled={locating}
            className="glass-panel p-2.5 rounded-2xl text-[var(--text-secondary)] hover:text-sky-400 hover:border-sky-400/40 transition-colors cursor-pointer disabled:opacity-60"
            title="Use my current location"
            aria-label="Use current location"
          >
            {locating ? (
              <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
            ) : (
              <LocateFixed className="w-4 h-4" />
            )}
          </button>

          <button
            id="btn-unit-toggle"
            onClick={onToggleUnit}
            className="glass-panel px-2.5 py-2 rounded-2xl font-mono-num text-xs font-bold text-[var(--text-primary)] hover:text-sky-400 hover:border-sky-400/40 transition-colors cursor-pointer"
            title="Switch °C / °F"
            aria-label={`Switch temperature unit, currently ${unit}`}
          >
            °{unit}
          </button>

          <button
            id="btn-theme-toggle"
            onClick={onToggleTheme}
            className="glass-panel p-2.5 rounded-2xl text-[var(--text-secondary)] hover:text-sky-400 hover:border-sky-400/40 transition-colors hidden sm:flex cursor-pointer"
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            id="btn-open-settings"
            onClick={onOpenSettings}
            className="glass-panel p-2.5 rounded-2xl text-[var(--text-secondary)] hover:text-sky-400 hover:border-sky-400/40 transition-colors cursor-pointer"
            title="Settings & Setup"
            aria-label="Open settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
