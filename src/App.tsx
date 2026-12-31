import { useCallback, useEffect, useState } from 'react';
import type {
  BatchWeatherPoint,
  FullWeatherData,
  GeoLocation,
  MapStyle,
  NavTab,
  NotificationPrefs,
  OverlayLayer,
  RadarData,
  TempUnit,
  WeatherAlert,
} from './types/weather';
import { DEFAULT_FAVOURITES, GLOBAL_CITIES } from './data/worldLocations';
import {
  buildGlobalHeatmapGrid,
  fetchBatchCurrentWeather,
  fetchFullWeather,
} from './services/weatherService';
import { reverseGeocode } from './services/geocodingService';
import { fetchRadarFrames } from './services/radarService';
import { fetchOfficialAlerts } from './services/alertsService';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { InteractiveWorldMap } from './components/InteractiveWorldMap';
import { CityDashboard } from './components/CityDashboard';
import { ForecastView } from './components/ForecastView';
import { ExploreView } from './components/ExploreView';
import { AlertsView } from './components/AlertsView';
import { FavouritesView } from './components/FavouritesView';
import { SettingsModal } from './components/SettingsModal';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('world');
  const [unit, setUnit] = useState<TempUnit>(() => readStored('ww360_unit', 'C'));
  const [theme, setTheme] = useState<'dark' | 'light'>(() => readStored('ww360_theme', 'dark'));
  const [mapStyle, setMapStyle] = useState<MapStyle>('dark');
  const [overlayLayer, setOverlayLayer] = useState<OverlayLayer>('temperature');
  const [showBoundaries, setShowBoundaries] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [favourites, setFavourites] = useState<GeoLocation[]>(() =>
    readStored('ww360_favourites', DEFAULT_FAVOURITES)
  );
  const [compareList, setCompareList] = useState<GeoLocation[]>(() =>
    readStored('ww360_compare', [GLOBAL_CITIES[0], GLOBAL_CITIES[1], GLOBAL_CITIES[2]])
  );
  const [notifications, setNotifications] = useState<NotificationPrefs>(() =>
    readStored('ww360_notifs', {
      enabled: false,
      rainExpected: true,
      severeAlerts: true,
      tempChange: false,
      heatwave: true,
      coldWave: true,
    })
  );

  // Live weather state
  const [cityWeather, setCityWeather] = useState<Map<string, BatchWeatherPoint>>(new Map());
  const [heatmapPoints, setHeatmapPoints] = useState<BatchWeatherPoint[]>([]);
  const [radarData, setRadarData] = useState<RadarData | null>(null);
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alertsError, setAlertsError] = useState<string | null>(null);

  // Selected location dashboard
  const [selectedData, setSelectedData] = useState<FullWeatherData | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);

  // Forecast view always has an active weather target (defaults to New Delhi)
  const [activeForecastData, setActiveForecastData] = useState<FullWeatherData | null>(null);

  // Map navigation & user location
  const [targetCenter, setTargetCenter] = useState<{ lat: number; lon: number; zoom: number } | null>(
    null
  );
  const [userLocation, setUserLocation] = useState<GeoLocation | null>(null);
  const [locating, setLocating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      if (mapStyle === 'standard') setMapStyle('dark');
    } else {
      root.classList.remove('dark');
      if (mapStyle === 'dark') setMapStyle('standard');
    }
    localStorage.setItem('ww360_theme', JSON.stringify(theme));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ww360_unit', JSON.stringify(unit));
  }, [unit]);

  useEffect(() => {
    localStorage.setItem('ww360_favourites', JSON.stringify(favourites));
  }, [favourites]);

  useEffect(() => {
    localStorage.setItem('ww360_compare', JSON.stringify(compareList));
  }, [compareList]);

  useEffect(() => {
    localStorage.setItem('ww360_notifs', JSON.stringify(notifications));
  }, [notifications]);

  // Initial load: batch global city temperatures + global heatmap grid + radar + alerts + default forecast
  useEffect(() => {
    fetchBatchCurrentWeather(GLOBAL_CITIES, 'global_cities')
      .then((pts) => {
        const m = new Map<string, BatchWeatherPoint>();
        pts.forEach((p) => m.set(p.id, p));
        setCityWeather(m);
      })
      .catch(() => {
        showToast('Could not load global city temperatures. Check connection.');
      });

    fetchBatchCurrentWeather(buildGlobalHeatmapGrid(), 'global_heatmap_grid')
      .then((pts) => setHeatmapPoints(pts))
      .catch(() => {});

    fetchRadarFrames()
      .then((data) => setRadarData(data))
      .catch(() => {});

    loadAlerts(false);

    fetchFullWeather(GLOBAL_CITIES[0])
      .then((data) => setActiveForecastData(data))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAlerts = useCallback(async (forceRefresh = false) => {
    setAlertsLoading(true);
    setAlertsError(null);
    try {
      const list = await fetchOfficialAlerts(forceRefresh);
      setAlerts(list);
    } catch (err) {
      setAlertsError((err as Error).message || 'Could not load official alerts.');
    } finally {
      setAlertsLoading(false);
    }
  }, []);

  const openLocationDashboard = useCallback(
    async (loc: GeoLocation, forceRefresh = false, flyTo = true) => {
      setDrawerOpen(true);
      setDrawerLoading(true);
      setDrawerError(null);
      if (flyTo) {
        setTargetCenter({ lat: loc.latitude, lon: loc.longitude, zoom: 7 });
      }
      try {
        const data = await fetchFullWeather(loc, forceRefresh);
        setSelectedData(data);
        setActiveForecastData(data);
      } catch (err) {
        setDrawerError((err as Error).message || 'Failed to fetch weather data.');
      } finally {
        setDrawerLoading(false);
      }
    },
    []
  );

  const handleMapClickCoords = useCallback(
    async (lat: number, lon: number) => {
      const loc = await reverseGeocode(lat, lon);
      openLocationDashboard(loc, false, false);
    },
    [openLocationDashboard]
  );

  const handleRequestUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by this browser. Use search instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const loc = await reverseGeocode(latitude, longitude);
          loc.label = 'Current';
          setUserLocation(loc);
          setActiveTab('world');
          setTargetCenter({ lat: latitude, lon: longitude, zoom: 9 });
          openLocationDashboard(loc, true, false);
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          showToast('Location permission denied. Please search for your city manually.');
        } else {
          showToast('Unable to determine your location right now.');
        }
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, [openLocationDashboard, showToast]);

  const handleToggleFavourite = useCallback(
    (loc: GeoLocation) => {
      setFavourites((prev) => {
        const exists = prev.some((f) => f.id === loc.id);
        if (exists) {
          showToast(`Removed ${loc.name} from favourites`);
          return prev.filter((f) => f.id !== loc.id);
        }
        showToast(`Saved ${loc.name} to favourites`);
        return [loc, ...prev];
      });
    },
    [showToast]
  );

  const handleToggleCompare = useCallback(
    (loc: GeoLocation) => {
      setCompareList((prev) => {
        const exists = prev.some((c) => c.id === loc.id);
        if (exists) {
          return prev.filter((c) => c.id !== loc.id);
        }
        if (prev.length >= 5) {
          showToast('Maximum 5 locations can be compared at once.');
          return prev;
        }
        showToast(`Added ${loc.name} to comparison`);
        return [...prev, loc];
      });
    },
    [showToast]
  );

  const handleJumpToMap = useCallback((lat: number, lon: number, zoom: number) => {
    setActiveTab('world');
    setDrawerOpen(false);
    setTimeout(() => {
      setTargetCenter({ lat, lon, zoom });
    }, 60);
  }, []);

  const extremeAlertCount = alerts.filter(
    (a) => a.severity === 'Extreme' || a.severity === 'Severe'
  ).length;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Persistent Top Bar */}
      <TopBar
        unit={unit}
        onToggleUnit={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onSelectLocation={(loc) => {
          setActiveTab('world');
          openLocationDashboard(loc, false, true);
        }}
        onRequestUserLocation={handleRequestUserLocation}
        locating={locating}
        onOpenSettings={() => setSettingsOpen(true)}
        onGoHome={() => {
          setActiveTab('world');
          setDrawerOpen(false);
          setTargetCenter({ lat: 16, lon: 12, zoom: 2.1 });
        }}
      />

      {/* Active View */}
      <main className="h-full w-full">
        {/* Keep world map mounted to preserve smooth zoom/pan & tile cache */}
        <div className={activeTab === 'world' ? 'h-full w-full' : 'hidden'}>
          <InteractiveWorldMap
            unit={unit}
            theme={theme}
            mapStyle={mapStyle}
            onChangeMapStyle={setMapStyle}
            overlayLayer={overlayLayer}
            onChangeOverlayLayer={setOverlayLayer}
            showBoundaries={showBoundaries}
            onToggleBoundaries={() => setShowBoundaries((b) => !b)}
            cityWeather={cityWeather}
            heatmapPoints={heatmapPoints}
            radarData={radarData}
            targetCenter={targetCenter}
            userLocation={userLocation}
            onSelectLocation={(loc) => openLocationDashboard(loc, false, false)}
            onMapClickCoords={handleMapClickCoords}
          />
        </div>

        {activeTab === 'forecast' && (
          <ForecastView
            activeWeather={activeForecastData}
            unit={unit}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onSelectLocation={(loc) => openLocationDashboard(loc, false, false)}
          />
        )}

        {activeTab === 'explore' && (
          <ExploreView
            unit={unit}
            onSelectLocation={(loc) => openLocationDashboard(loc, false, false)}
            onJumpToMap={handleJumpToMap}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsView
            alerts={alerts}
            loading={alertsLoading}
            error={alertsError}
            onRefresh={() => loadAlerts(true)}
          />
        )}

        {activeTab === 'favourites' && (
          <FavouritesView
            favourites={favourites}
            unit={unit}
            onSelectLocation={(loc) => openLocationDashboard(loc, false, false)}
            onRemoveFavourite={(id) => setFavourites((prev) => prev.filter((f) => f.id !== id))}
            onAddFavourite={handleToggleFavourite}
            onJumpToMap={handleJumpToMap}
          />
        )}
      </main>

      {/* City Weather Dashboard Slide-Over */}
      {drawerOpen && (
        <CityDashboard
          data={selectedData}
          loading={drawerLoading}
          error={drawerError}
          unit={unit}
          isFavourite={Boolean(
            selectedData && favourites.some((f) => f.id === selectedData.location.id)
          )}
          isInCompare={Boolean(
            selectedData && compareList.some((c) => c.id === selectedData.location.id)
          )}
          onClose={() => setDrawerOpen(false)}
          onRefresh={() => {
            if (selectedData) openLocationDashboard(selectedData.location, true, false);
          }}
          onToggleFavourite={handleToggleFavourite}
          onToggleCompare={handleToggleCompare}
          onFlyToMap={(loc) => {
            handleJumpToMap(loc.latitude, loc.longitude, 9);
          }}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        unit={unit}
        onChangeUnit={setUnit}
        theme={theme}
        onChangeTheme={setTheme}
        notifications={notifications}
        onChangeNotifications={setNotifications}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-[1600] glass-panel px-4 py-2 rounded-full text-xs font-medium text-[var(--text-primary)] shadow-lg pointer-events-none">
          {toast}
        </div>
      )}

      {/* Persistent Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'world') setDrawerOpen(false);
        }}
        alertCount={extremeAlertCount}
      />
    </div>
  );
}

export default App;
