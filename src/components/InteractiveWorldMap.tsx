import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';
import {
  Layers,
  Flame,
  CloudRain,
  Map as MapIcon,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Plus,
  Minus,
  Globe2,
  EyeOff,
} from 'lucide-react';
import type {
  BatchWeatherPoint,
  GeoLocation,
  MapStyle,
  OverlayLayer,
  RadarData,
  TempUnit,
} from '../types/weather';
import {
  decodeWmoCode,
  formatTemp,
  formatTempShort,
  getTempColor,
  getTempRGB,
} from '../utils/weatherUtils';
import { GLOBAL_CITIES } from '../data/worldLocations';
import { buildRadarTileUrl } from '../services/radarService';
import { isGoogleMapsConfigured, loadGoogleMapsScript } from '../services/googleMapsLoader';

interface InteractiveWorldMapProps {
  unit: TempUnit;
  theme: 'dark' | 'light';
  mapStyle: MapStyle;
  onChangeMapStyle: (style: MapStyle) => void;
  overlayLayer: OverlayLayer;
  onChangeOverlayLayer: (layer: OverlayLayer) => void;
  showBoundaries: boolean;
  onToggleBoundaries: () => void;
  cityWeather: Map<string, BatchWeatherPoint>;
  heatmapPoints: BatchWeatherPoint[];
  radarData: RadarData | null;
  targetCenter: { lat: number; lon: number; zoom: number } | null;
  userLocation: GeoLocation | null;
  onSelectLocation: (loc: GeoLocation) => void;
  onMapClickCoords: (lat: number, lon: number) => void;
  highlightedCountryCode?: string | null;
}

const TILE_URLS: Record<MapStyle, { url: string; attribution: string; maxZoom: number }> = {
  dark: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, HERE, Garmin, OpenStreetMap',
    maxZoom: 16,
  },
  standard: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, Maxar, Earthstar Geographics',
    maxZoom: 18,
  },
  terrain: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap &copy; OpenStreetMap',
    maxZoom: 16,
  },
};

const GOOGLE_DARK_STYLES = [
  { elementType: 'geometry', stylers: [{ color: '#0b1424' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b1424' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#060c17' }] },
  { featureType: 'administrative.country', elementType: 'geometry.stroke', stylers: [{ color: '#334155' }] },
  { featureType: 'administrative.province', elementType: 'geometry.stroke', stylers: [{ color: '#1e293b' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'road', elementType: 'labels', stylers: [{ visibility: 'off' }] },
];

export function InteractiveWorldMap({
  unit,
  theme,
  mapStyle,
  onChangeMapStyle,
  overlayLayer,
  onChangeOverlayLayer,
  showBoundaries,
  onToggleBoundaries,
  cityWeather,
  heatmapPoints,
  radarData,
  targetCenter,
  userLocation,
  onSelectLocation,
  onMapClickCoords,
}: InteractiveWorldMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const baseTileRef = useRef<L.TileLayer | null>(null);
  const boundaryLayerRef = useRef<L.GeoJSON | null>(null);
  const radarTileRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);

  const [zoom, setZoom] = useState(2.5);
  const [styleMenuOpen, setStyleMenuOpen] = useState(false);
  const [radarIndex, setRadarIndex] = useState(0);
  const [radarPlaying, setRadarPlaying] = useState(false);
  const [mapEngine, setMapEngine] = useState<'leaflet' | 'google'>('leaflet');
  const [googleError, setGoogleError] = useState<string | null>(null);

  const countriesGeoJson = useMemo(() => {
    const topo = countriesAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    return feature(topo, topo.objects.countries);
  }, []);

  const radarFrames = useMemo(() => {
    if (!radarData) return [];
    return [...radarData.past, ...radarData.nowcast];
  }, [radarData]);

  useEffect(() => {
    if (radarFrames.length > 0) {
      setRadarIndex(Math.max(0, (radarData?.past.length ?? radarFrames.length) - 1));
    }
  }, [radarFrames.length, radarData?.past.length]);

  // Radar animation playback loop
  useEffect(() => {
    if (!radarPlaying || overlayLayer !== 'radar' || radarFrames.length === 0) return;
    const id = setInterval(() => {
      setRadarIndex((prev) => (prev + 1) % radarFrames.length);
    }, 850);
    return () => clearInterval(id);
  }, [radarPlaying, overlayLayer, radarFrames.length]);

  // Attempt Google Maps if API key is configured; otherwise initialize interactive Leaflet map
  useEffect(() => {
    if (!containerRef.current) return;

    if (isGoogleMapsConfigured()) {
      let cancelled = false;
      loadGoogleMapsScript()
        .then(() => {
          if (cancelled || !containerRef.current) return;
          setMapEngine('google');
          setGoogleError(null);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const gm = (window as any).google.maps;
          const map = new gm.Map(containerRef.current, {
            center: { lat: 20, lng: 35 },
            zoom: 3,
            minZoom: 2,
            maxZoom: 18,
            mapTypeId: mapStyle === 'satellite' ? 'hybrid' : mapStyle === 'terrain' ? 'terrain' : 'roadmap',
            styles: mapStyle === 'dark' ? GOOGLE_DARK_STYLES : undefined,
            disableDefaultUI: true,
            gestureHandling: 'greedy',
          });
          map.data.addGeoJson(countriesGeoJson);
          map.data.setStyle({
            fillOpacity: 0,
            strokeColor: '#38bdf8',
            strokeOpacity: 0.25,
            strokeWeight: 1,
          });
          map.addListener('click', (e: { latLng: { lat: () => number; lng: () => number } }) => {
            onMapClickCoords(e.latLng.lat(), e.latLng.lng());
          });
        })
        .catch((err) => {
          if (cancelled) return;
          setGoogleError((err as Error).message);
          setMapEngine('leaflet');
        });
      return () => {
        cancelled = true;
      };
    }

    // Leaflet interactive map engine
    if (leafletMapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [16, 12],
      zoom: 2.1,
      minZoom: 1.5,
      maxZoom: 16,
      zoomControl: false,
      worldCopyJump: true,
      preferCanvas: true,
    });

    const initialStyle = TILE_URLS[mapStyle];
    baseTileRef.current = L.tileLayer(initialStyle.url, {
      attribution: initialStyle.attribution,
      maxZoom: initialStyle.maxZoom,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);

    map.on('zoomend moveend', () => {
      setZoom(map.getZoom());
      drawHeatmap();
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      onMapClickCoords(e.latlng.lat, e.latlng.lng);
    });

    leafletMapRef.current = map;

    setTimeout(() => {
      map.invalidateSize();
      drawHeatmap();
    }, 150);

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update base tile layer when map style changes
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;
    if (baseTileRef.current) {
      map.removeLayer(baseTileRef.current);
    }
    const cfg = TILE_URLS[mapStyle];
    baseTileRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
    baseTileRef.current.bringToBack();
  }, [mapStyle]);

  // Real Natural Earth GeoJSON country boundaries
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;

    if (boundaryLayerRef.current) {
      map.removeLayer(boundaryLayerRef.current);
      boundaryLayerRef.current = null;
    }

    if (!showBoundaries) return;

    boundaryLayerRef.current = L.geoJSON(countriesGeoJson as GeoJSON.GeoJsonObject, {
      interactive: false,
      style: {
        color: theme === 'dark' ? '#38bdf8' : '#0284c7',
        weight: 0.9,
        opacity: theme === 'dark' ? 0.28 : 0.35,
        fillOpacity: 0,
      },
    }).addTo(map);
  }, [showBoundaries, countriesGeoJson, theme]);

  // Fly to target center when user searches or picks a country/state
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || !targetCenter) return;
    map.flyTo([targetCenter.lat, targetCenter.lon], targetCenter.zoom, {
      duration: 1.1,
    });
  }, [targetCenter]);

  // User location pulse dot
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;
    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
      userMarkerRef.current = null;
    }
    if (!userLocation) return;

    userMarkerRef.current = L.circleMarker([userLocation.latitude, userLocation.longitude], {
      radius: 8,
      color: '#ffffff',
      weight: 2.5,
      fillColor: '#38bdf8',
      fillOpacity: 1,
    })
      .bindTooltip('Your location', { direction: 'top', offset: [0, -8] })
      .addTo(map);
  }, [userLocation]);

  // Radar tile overlay
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;

    if (radarTileRef.current) {
      map.removeLayer(radarTileRef.current);
      radarTileRef.current = null;
    }

    if (overlayLayer !== 'radar' || !radarData || radarFrames.length === 0) return;

    const frame = radarFrames[radarIndex];
    if (!frame) return;

    const tileUrl = buildRadarTileUrl(radarData.host, frame.path, 4);
    radarTileRef.current = L.tileLayer(tileUrl, {
      opacity: 0.68,
      maxNativeZoom: 7,
      maxZoom: 16,
      attribution: 'Radar: RainViewer',
    }).addTo(map);
  }, [overlayLayer, radarData, radarFrames, radarIndex]);

  // Zoom-aware temperature markers
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    const showRegional = zoom >= 3.8;
    const citiesToShow = GLOBAL_CITIES.filter((c) => (showRegional ? c.isRegional : c.isMajor));

    citiesToShow.forEach((city) => {
      const w = cityWeather.get(city.id);
      const tempText = w ? formatTempShort(w.temperature, unit) : '--';
      const bg = w ? getTempColor(w.temperature) : '#334155';
      const desc = w ? decodeWmoCode(w.weatherCode).label : 'Loading live data';

      const icon = L.divIcon({
        className: 'ww360-temp-pill',
        html: `<div class="ww360-marker" style="background:${bg}cc" title="${city.name}: ${desc}">
          <span class="ww360-city">${city.name}</span>
          <span class="ww360-temp">${tempText}</span>
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [40, 14],
      });

      const marker = L.marker([city.latitude, city.longitude], { icon });
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectLocation(city);
      });
      marker.addTo(group);
    });
  }, [cityWeather, zoom, unit, onSelectLocation]);

  // Real Open-Meteo grid temperature heatmap canvas renderer
  const drawHeatmap = () => {
    const canvas = canvasRef.current;
    const map = leafletMapRef.current;
    if (!canvas || !map) return;

    const size = map.getSize();
    if (canvas.width !== size.x || canvas.height !== size.y) {
      canvas.width = size.x;
      canvas.height = size.y;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (overlayLayer !== 'temperature' || heatmapPoints.length === 0) return;

    const z = map.getZoom();
    // Scale smoothing radius cleanly with map zoom so the real grid points blend smoothly
    const radius = Math.max(70, Math.min(280, 68 * Math.pow(1.48, z - 1.8)));

    heatmapPoints.forEach((pt) => {
      const point = map.latLngToContainerPoint([pt.latitude, pt.longitude]);
      if (
        point.x < -radius ||
        point.x > size.x + radius ||
        point.y < -radius ||
        point.y > size.y + radius
      ) {
        return;
      }

      const [r, g, b] = getTempRGB(pt.temperature);
      const grad = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.42)`);
      grad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.18)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  useEffect(() => {
    drawHeatmap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heatmapPoints, overlayLayer, zoom]);

  const handleZoomIn = () => leafletMapRef.current?.zoomIn();
  const handleZoomOut = () => leafletMapRef.current?.zoomOut();
  const handleResetWorld = () => leafletMapRef.current?.flyTo([16, 12], 2.1, { duration: 0.9 });

  const activeRadarFrame = radarFrames[radarIndex];

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Interactive map canvas */}
      <div ref={containerRef} className="w-full h-full" id="world-map-container" />

      {/* Synchronized Open-Meteo temperature heatmap canvas overlay */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[400] transition-opacity duration-300"
        style={{ opacity: overlayLayer === 'temperature' ? 0.92 : 0 }}
      />

      {/* Provider badge (honest indicator of active map engine) */}
      <div className="fixed top-[68px] left-3 sm:left-4 z-[600] pointer-events-auto flex flex-col gap-1.5">
        <div className="glass-panel px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[10px] font-medium text-[var(--text-secondary)]">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              mapEngine === 'google' ? 'bg-emerald-400' : 'bg-sky-400'
            }`}
          />
          {mapEngine === 'google'
            ? 'Google Maps Platform'
            : 'Interactive World Map · Open-Meteo Live Grid'}
        </div>
        {googleError && (
          <div className="glass-panel px-2.5 py-1 rounded-lg text-[10px] text-amber-400 max-w-xs">
            Google Maps fallback active: {googleError}
          </div>
        )}
      </div>

      {/* Right-side floating map controls */}
      <div className="fixed right-3 sm:right-4 top-[72px] z-[600] flex flex-col gap-2">
        {/* Overlay switcher */}
        <div className="glass-panel rounded-2xl p-1 flex flex-col gap-1">
          <button
            id="btn-overlay-temp"
            onClick={() => onChangeOverlayLayer('temperature')}
            className={`p-2 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              overlayLayer === 'temperature'
                ? 'bg-sky-500/22 text-sky-400'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            title="Temperature Heatmap (Open-Meteo Grid)"
          >
            <Flame className="w-4 h-4" />
          </button>
          <button
            id="btn-overlay-radar"
            onClick={() => onChangeOverlayLayer('radar')}
            className={`p-2 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              overlayLayer === 'radar'
                ? 'bg-sky-500/22 text-sky-400'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            title="Live Precipitation Radar (RainViewer)"
          >
            <CloudRain className="w-4 h-4" />
          </button>
          <button
            id="btn-overlay-none"
            onClick={() => onChangeOverlayLayer('none')}
            className={`p-2 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              overlayLayer === 'none'
                ? 'bg-sky-500/22 text-sky-400'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            title="Hide overlay"
          >
            <EyeOff className="w-4 h-4" />
          </button>
        </div>

        {/* Map style & boundaries */}
        <div className="relative">
          <button
            id="btn-map-layers"
            onClick={() => setStyleMenuOpen((v) => !v)}
            className={`glass-panel p-2.5 rounded-2xl flex items-center justify-center transition-colors cursor-pointer ${
              styleMenuOpen ? 'text-sky-400 border-sky-400/50' : 'text-[var(--text-secondary)]'
            }`}
            title="Map style & boundaries"
          >
            <Layers className="w-4 h-4" />
          </button>

          {styleMenuOpen && (
            <div className="glass-panel absolute right-full mr-2 top-0 rounded-2xl p-2 w-40 flex flex-col gap-1">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Map Style
              </div>
              {(['dark', 'standard', 'satellite', 'terrain'] as MapStyle[]).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    onChangeMapStyle(s);
                    setStyleMenuOpen(false);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-medium text-left capitalize flex items-center gap-2 cursor-pointer ${
                    mapStyle === s
                      ? 'bg-sky-500/20 text-sky-400'
                      : 'text-[var(--text-secondary)] hover:bg-slate-500/15'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  {s}
                </button>
              ))}
              <div className="my-1 border-t border-[var(--border-subtle)]" />
              <button
                onClick={onToggleBoundaries}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium text-left flex items-center justify-between cursor-pointer ${
                  showBoundaries ? 'text-sky-400' : 'text-[var(--text-muted)]'
                }`}
              >
                <span>Borders</span>
                <span className="text-[10px] uppercase">{showBoundaries ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Zoom controls */}
        {mapEngine === 'leaflet' && (
          <div className="glass-panel rounded-2xl p-1 flex flex-col gap-1">
            <button
              onClick={handleZoomIn}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-sky-400 transition-colors cursor-pointer"
              aria-label="Zoom in"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-sky-400 transition-colors cursor-pointer"
              aria-label="Zoom out"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetWorld}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-sky-400 transition-colors cursor-pointer"
              aria-label="Reset world view"
              title="Reset world view"
            >
              <Globe2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Temperature color scale legend OR radar timeline player */}
      {overlayLayer === 'temperature' && (
        <div className="fixed bottom-[82px] left-3 sm:left-4 z-[600] glass-panel rounded-2xl px-3 py-2 pointer-events-auto">
          <div className="flex items-center justify-between gap-4 mb-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Thermal Scale
            </span>
            <span className="font-mono-num text-[9px] text-[var(--text-muted)]">
              Open-Meteo Grid
            </span>
          </div>
          <div
            className="w-44 sm:w-52 h-2 rounded-full"
            style={{
              background:
                'linear-gradient(90deg, #1d4ed8 0%, #38bdf8 25%, #10b981 48%, #eab308 68%, #f97316 84%, #ef4444 100%)',
            }}
          />
          <div className="flex justify-between mt-1 font-mono-num text-[9px] text-[var(--text-secondary)]">
            <span>{formatTemp(-15, unit)}</span>
            <span>{formatTemp(0, unit)}</span>
            <span>{formatTemp(15, unit)}</span>
            <span>{formatTemp(28, unit)}</span>
            <span>{formatTemp(40, unit)}</span>
          </div>
        </div>
      )}

      {overlayLayer === 'radar' && radarFrames.length > 0 && (
        <div className="fixed bottom-[82px] left-3 right-3 sm:right-auto sm:w-96 z-[600] glass-panel rounded-2xl px-3.5 py-2.5 pointer-events-auto">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5">
              <CloudRain className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                RainViewer Live Radar
              </span>
            </div>
            <span className="font-mono-num text-[10px] text-sky-400">
              {activeRadarFrame
                ? new Date(activeRadarFrame.time * 1000).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '--:--'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setRadarIndex((prev) => (prev - 1 + radarFrames.length) % radarFrames.length)
              }
              className="p-1.5 rounded-lg hover:bg-slate-500/20 text-[var(--text-secondary)] cursor-pointer"
              aria-label="Previous radar frame"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setRadarPlaying((p) => !p)}
              className="p-1.5 rounded-lg bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer"
              aria-label={radarPlaying ? 'Pause radar' : 'Play radar'}
            >
              {radarPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setRadarIndex((prev) => (prev + 1) % radarFrames.length)}
              className="p-1.5 rounded-lg hover:bg-slate-500/20 text-[var(--text-secondary)] cursor-pointer"
              aria-label="Next radar frame"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
            <input
              type="range"
              min={0}
              max={radarFrames.length - 1}
              value={radarIndex}
              onChange={(e) => setRadarIndex(Number(e.target.value))}
              className="flex-1 accent-sky-400 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
}
