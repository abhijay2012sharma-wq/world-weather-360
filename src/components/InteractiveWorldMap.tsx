import { useEffect, useMemo, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker } from 'maplibre-gl';
import type { GeoJSONSource, MapMouseEvent, StyleSpecification } from 'maplibre-gl';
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
  RotateCw,
  Compass,
  Box,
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
}

const STYLE_CONFIG: Record<
  MapStyle,
  {
    label: string;
    tiles: string[];
    labelsTiles?: string[];
    attribution: string;
    maxZoom: number;
  }
> = {
  satellite: {
    label: 'Google Earth 3D',
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    ],
    labelsTiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    ],
    attribution: '© Esri, Maxar, Earthstar Geographics, OpenStreetMap',
    maxZoom: 18,
  },
  standard: {
    label: 'Colorful Streets',
    tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
  },
  terrain: {
    label: '3D Terrain',
    tiles: ['https://tile.opentopomap.org/{z}/{x}/{y}.png'],
    attribution: '© OpenTopoMap © OpenStreetMap',
    maxZoom: 16,
  },
  dark: {
    label: 'Dark Station',
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    ],
    attribution: '© Esri, HERE, Garmin, OpenStreetMap',
    maxZoom: 16,
  },
};

function buildBaseStyle(
  styleKey: MapStyle,
  isGlobe: boolean,
  countriesGeoJson: GeoJSON.FeatureCollection,
  showBoundaries: boolean
): StyleSpecification {
  const cfg = STYLE_CONFIG[styleKey];
  const sources: StyleSpecification['sources'] = {
    'ww360-base': {
      type: 'raster',
      tiles: cfg.tiles,
      tileSize: 256,
      maxzoom: cfg.maxZoom,
      attribution: cfg.attribution,
    },
    'ww360-countries': {
      type: 'geojson',
      data: countriesGeoJson,
    },
    'ww360-heatmap': {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    },
  };

  const layers: StyleSpecification['layers'] = [
    {
      id: 'ww360-base-layer',
      type: 'raster',
      source: 'ww360-base',
      paint: {
        'raster-saturation': styleKey === 'satellite' ? 0.18 : 0.08,
        'raster-contrast': styleKey === 'satellite' ? 0.08 : 0,
      },
    },
    {
      id: 'ww360-heatmap-layer',
      type: 'heatmap',
      source: 'ww360-heatmap',
      paint: {
        'heatmap-weight': ['interpolate', ['linear'], ['get', 'temp'], -25, 0.25, 42, 1.0],
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.85, 5, 1.25],
        'heatmap-color': [
          'interpolate',
          ['linear'],
          ['heatmap-density'],
          0, 'rgba(29, 78, 216, 0)',
          0.18, 'rgba(37, 99, 235, 0.55)',
          0.36, 'rgba(56, 189, 248, 0.6)',
          0.54, 'rgba(16, 185, 129, 0.62)',
          0.7, 'rgba(234, 179, 8, 0.68)',
          0.85, 'rgba(249, 115, 22, 0.76)',
          1, 'rgba(239, 68, 68, 0.86)',
        ],
        'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 52, 3, 95, 6, 150],
        'heatmap-opacity': 0.5,
      },
    },
    {
      id: 'ww360-country-borders',
      type: 'line',
      source: 'ww360-countries',
      layout: {
        visibility: showBoundaries ? 'visible' : 'none',
      },
      paint: {
        'line-color': styleKey === 'satellite' ? 'rgba(255,255,255,0.45)' : 'rgba(56,189,248,0.45)',
        'line-width': 1,
      },
    },
  ];

  if (cfg.labelsTiles) {
    sources['ww360-labels'] = {
      type: 'raster',
      tiles: cfg.labelsTiles,
      tileSize: 256,
      maxzoom: cfg.maxZoom,
    };
    layers.push({
      id: 'ww360-labels-layer',
      type: 'raster',
      source: 'ww360-labels',
      paint: {
        'raster-opacity': 0.92,
      },
    });
  }

  return {
    version: 8,
    projection: { type: isGlobe ? 'globe' : 'mercator' },
    sky: {
      'sky-color': '#0b1e3b',
      'horizon-color': '#38bdf8',
      'fog-color': '#0b1930',
      'sky-horizon-blend': 0.45,
      'horizon-fog-blend': 0.5,
      'fog-ground-blend': 0.4,
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 0.95, 6, 0.35],
    },
    sources,
    layers,
  };
}

const GOOGLE_DARK_STYLES = [
  { elementType: 'geometry', stylers: [{ color: '#0b1424' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b1424' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#060c17' }] },
];

export function InteractiveWorldMap({
  unit,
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
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const userMarkerRef = useRef<Marker | null>(null);
  const spinFrameRef = useRef<number | null>(null);
  const styleReadyRef = useRef(false);

  const [isGlobe, setIsGlobe] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isTilted, setIsTilted] = useState(false);
  const [zoom, setZoom] = useState(2.15);
  const [styleMenuOpen, setStyleMenuOpen] = useState(false);
  const [radarIndex, setRadarIndex] = useState(0);
  const [radarPlaying, setRadarPlaying] = useState(false);
  const [mapEngine, setMapEngine] = useState<'globe' | 'google'>('globe');
  const [googleError, setGoogleError] = useState<string | null>(null);

  const countriesGeoJson = useMemo(() => {
    const topo = countriesAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    return feature(topo, topo.objects.countries) as unknown as GeoJSON.FeatureCollection;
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

  useEffect(() => {
    if (!radarPlaying || overlayLayer !== 'radar' || radarFrames.length === 0) return;
    const id = setInterval(() => {
      setRadarIndex((prev) => (prev + 1) % radarFrames.length);
    }, 850);
    return () => clearInterval(id);
  }, [radarPlaying, overlayLayer, radarFrames.length]);

  // Sync GeoJSON heatmap + overlay visibility + radar tiles onto MapLibre globe
  const syncOverlays = (map: MapLibreMap) => {
    if (!map.isStyleLoaded()) return;

    // 1. Real Open-Meteo temperature heatmap source
    const heatSrc = map.getSource('ww360-heatmap') as GeoJSONSource | undefined;
    if (heatSrc) {
      const features: GeoJSON.Feature[] = heatmapPoints.map((pt) => ({
        type: 'Feature',
        properties: { temp: pt.temperature },
        geometry: {
          type: 'Point',
          coordinates: [pt.longitude, pt.latitude],
        },
      }));
      heatSrc.setData({ type: 'FeatureCollection', features });
    }

    if (map.getLayer('ww360-heatmap-layer')) {
      map.setLayoutProperty(
        'ww360-heatmap-layer',
        'visibility',
        overlayLayer === 'temperature' ? 'visible' : 'none'
      );
    }

    // 2. Country boundaries toggle
    if (map.getLayer('ww360-country-borders')) {
      map.setLayoutProperty(
        'ww360-country-borders',
        'visibility',
        showBoundaries ? 'visible' : 'none'
      );
    }

    // 3. RainViewer animated radar layer
    const activeFrame = radarFrames[radarIndex];
    if (overlayLayer === 'radar' && radarData && activeFrame) {
      const tileUrl = buildRadarTileUrl(radarData.host, activeFrame.path, 4);
      if (map.getLayer('ww360-radar-layer')) map.removeLayer('ww360-radar-layer');
      if (map.getSource('ww360-radar')) map.removeSource('ww360-radar');

      map.addSource('ww360-radar', {
        type: 'raster',
        tiles: [tileUrl],
        tileSize: 256,
        maxzoom: 7,
      });
      const beforeId = map.getLayer('ww360-labels-layer') ? 'ww360-labels-layer' : undefined;
      map.addLayer(
        {
          id: 'ww360-radar-layer',
          type: 'raster',
          source: 'ww360-radar',
          paint: { 'raster-opacity': 0.72 },
        },
        beforeId
      );
    } else {
      if (map.getLayer('ww360-radar-layer')) map.removeLayer('ww360-radar-layer');
      if (map.getSource('ww360-radar')) map.removeSource('ww360-radar');
    }
  };

  // Initialize 3D Globe (MapLibre GL) or Google Maps if API key is configured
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
            center: { lat: 20, lng: 78 },
            zoom: 3,
            minZoom: 2,
            maxZoom: 18,
            mapTypeId: mapStyle === 'satellite' ? 'hybrid' : mapStyle === 'terrain' ? 'terrain' : 'roadmap',
            styles: mapStyle === 'dark' ? GOOGLE_DARK_STYLES : undefined,
            tilt: 45,
            disableDefaultUI: true,
            gestureHandling: 'greedy',
          });
          map.data.addGeoJson(countriesGeoJson);
          map.data.setStyle({
            fillOpacity: 0,
            strokeColor: '#ffffff',
            strokeOpacity: 0.35,
            strokeWeight: 1,
          });
          map.addListener('click', (e: { latLng: { lat: () => number; lng: () => number } }) => {
            onMapClickCoords(e.latLng.lat(), e.latLng.lng());
          });
        })
        .catch((err) => {
          if (cancelled) return;
          setGoogleError((err as Error).message);
          setMapEngine('globe');
        });
      return () => {
        cancelled = true;
      };
    }

    if (mapRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: buildBaseStyle(mapStyle, isGlobe, countriesGeoJson, showBoundaries),
      center: [72, 22], // Opens centered on India / Asia / Europe colorful Earth view!
      zoom: 2.15,
      minZoom: 1.2,
      maxZoom: 16,
      pitch: 12,
      bearing: 0,
      attributionControl: { compact: true },
    });

    map.on('load', () => {
      styleReadyRef.current = true;
      syncOverlays(map);
    });

    map.on('style.load', () => {
      styleReadyRef.current = true;
      syncOverlays(map);
    });

    const updateZoom = () => setZoom(map.getZoom());
    map.on('zoomend', updateZoom);
    map.on('moveend', updateZoom);

    // Pause auto-rotation immediately whenever user interacts
    const stopSpin = () => setAutoRotate(false);
    map.on('dragstart', stopSpin);
    map.on('wheel', stopSpin);
    map.on('touchstart', stopSpin);

    map.on('click', (e: MapMouseEvent) => {
      setAutoRotate(false);
      onMapClickCoords(e.lngLat.lat, e.lngLat.lng);
    });

    mapRef.current = map;

    return () => {
      if (spinFrameRef.current) cancelAnimationFrame(spinFrameRef.current);
      map.remove();
      mapRef.current = null;
      styleReadyRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gentle Google Earth auto-rotation loop
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !autoRotate || !isGlobe) {
      if (spinFrameRef.current) {
        cancelAnimationFrame(spinFrameRef.current);
        spinFrameRef.current = null;
      }
      return;
    }

    let lastTime = performance.now();
    const spin = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const z = map.getZoom();
      if (z < 4.5 && !map.isMoving()) {
        const c = map.getCenter();
        c.lng += dt * 3.8; // Smooth gentle Earth rotation
        map.jumpTo({ center: c });
      }
      spinFrameRef.current = requestAnimationFrame(spin);
    };
    spinFrameRef.current = requestAnimationFrame(spin);

    return () => {
      if (spinFrameRef.current) cancelAnimationFrame(spinFrameRef.current);
    };
  }, [autoRotate, isGlobe]);

  // Update map style or 3D Globe vs 2D Flat projection
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    map.setStyle(buildBaseStyle(mapStyle, isGlobe, countriesGeoJson, showBoundaries));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapStyle, isGlobe]);

  // Re-sync overlays whenever heatmap, radar, or boundaries change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    syncOverlays(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heatmapPoints, overlayLayer, showBoundaries, radarData, radarIndex]);

  // Fly smoothly to searched location / country / state
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !targetCenter) return;
    setAutoRotate(false);
    map.flyTo({
      center: [targetCenter.lon, targetCenter.lat],
      zoom: Math.max(targetCenter.zoom, 1.8),
      pitch: targetCenter.zoom >= 5 ? 48 : 18,
      duration: 1800,
      essential: true,
    });
  }, [targetCenter]);

  // User GPS marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }
    if (!userLocation) return;

    const el = document.createElement('div');
    el.style.width = '18px';
    el.style.height = '18px';
    el.style.borderRadius = '9999px';
    el.style.background = '#38bdf8';
    el.style.border = '3px solid #ffffff';
    el.style.boxShadow = '0 0 0 6px rgba(56,189,248,0.35), 0 4px 12px rgba(0,0,0,0.5)';

    userMarkerRef.current = new Marker({ element: el })
      .setLngLat([userLocation.longitude, userLocation.latitude])
      .addTo(map);
  }, [userLocation]);

  // Live Open-Meteo temperature markers floating cleanly on the 3D globe
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const showRegional = zoom >= 3.6;
    const citiesToShow = GLOBAL_CITIES.filter((c) => {
      if (showRegional) return c.isRegional;
      // Avoid tight overlaps on the global sphere
      if (zoom < 2.8 && (c.id === 'ca-toronto' || c.id === 'fr-paris')) return false;
      return c.isMajor;
    });

    citiesToShow.forEach((city) => {
      const w = cityWeather.get(city.id);
      const tempText = w ? formatTempShort(w.temperature, unit) : '--';
      const bg = w ? getTempColor(w.temperature) : '#334155';
      const desc = w ? decodeWmoCode(w.weatherCode).label : 'Loading live data';

      const el = document.createElement('div');
      el.className = 'ww360-marker';
      el.style.background = `linear-gradient(135deg, ${bg}ee, ${bg}aa)`;
      el.title = `${city.name}: ${desc}`;
      el.innerHTML = `<span class="ww360-city">${city.name}</span><span class="ww360-temp">${tempText}</span>`;

      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        setAutoRotate(false);
        onSelectLocation(city);
      });

      const marker = new Marker({
        element: el,
        anchor: 'center',
      })
        .setLngLat([city.longitude, city.latitude])
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [cityWeather, zoom, unit, onSelectLocation]);

  const handleZoomIn = () => {
    setAutoRotate(false);
    mapRef.current?.zoomIn({ duration: 350 });
  };
  const handleZoomOut = () => {
    setAutoRotate(false);
    mapRef.current?.zoomOut({ duration: 350 });
  };
  const handleResetWorld = () => {
    mapRef.current?.flyTo({
      center: [72, 22],
      zoom: 2.15,
      pitch: 12,
      bearing: 0,
      duration: 1200,
    });
  };
  const handleToggleTilt = () => {
    const next = !isTilted;
    setIsTilted(next);
    setAutoRotate(false);
    mapRef.current?.easeTo({
      pitch: next ? 58 : 10,
      bearing: next ? -18 : 0,
      duration: 700,
    });
  };

  const activeRadarFrame = radarFrames[radarIndex];

  return (
    <div className="relative w-full h-full overflow-hidden ww360-space-stars bg-[#02050c]">
      {/* 3D Globe / Google Maps container */}
      <div ref={containerRef} className="w-full h-full" id="world-map-container" />

      {/* Active engine badge */}
      <div className="fixed top-[68px] left-3 sm:left-4 z-[600] pointer-events-auto flex flex-col gap-1.5">
        <div className="glass-panel px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[10px] font-medium text-[var(--text-secondary)]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
          {mapEngine === 'google'
            ? 'Google Maps 3D Platform'
            : `${isGlobe ? '3D Earth Globe' : '2D World Map'} · ${STYLE_CONFIG[mapStyle].label}`}
        </div>
        {googleError && (
          <div className="glass-panel px-2.5 py-1 rounded-lg text-[10px] text-amber-400 max-w-xs">
            Google Maps fallback active: {googleError}
          </div>
        )}
      </div>

      {/* Right-side floating 3D & weather layer controls */}
      <div className="fixed right-3 sm:right-4 top-[72px] z-[600] flex flex-col gap-2">
        {/* Weather Overlays */}
        <div className="glass-panel rounded-2xl p-1 flex flex-col gap-1">
          <button
            id="btn-overlay-temp"
            onClick={() => onChangeOverlayLayer('temperature')}
            className={`p-2 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              overlayLayer === 'temperature'
                ? 'bg-sky-500/28 text-sky-300'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
            title="Temperature Heatmap (Open-Meteo 3D Grid)"
          >
            <Flame className="w-4 h-4" />
          </button>
          <button
            id="btn-overlay-radar"
            onClick={() => onChangeOverlayLayer('radar')}
            className={`p-2 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              overlayLayer === 'radar'
                ? 'bg-sky-500/28 text-sky-300'
                : 'text-[var(--text-muted)] hover:text-white'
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
                ? 'bg-sky-500/28 text-sky-300'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
            title="Pure Satellite Earth (Hide Weather Overlay)"
          >
            <EyeOff className="w-4 h-4" />
          </button>
        </div>

        {/* 3D Earth Controls: Globe/2D, Tilt 3D, Auto-Rotate */}
        {mapEngine === 'globe' && (
          <div className="glass-panel rounded-2xl p-1 flex flex-col gap-1">
            <button
              id="btn-toggle-globe"
              onClick={() => setIsGlobe((g) => !g)}
              className={`p-2 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                isGlobe ? 'bg-emerald-500/22 text-emerald-300' : 'text-[var(--text-muted)] hover:text-white'
              }`}
              title={isGlobe ? 'Switch to 2D Flat Map' : 'Switch to 3D Earth Globe'}
            >
              <Globe2 className="w-4 h-4" />
            </button>
            <button
              id="btn-toggle-tilt"
              onClick={handleToggleTilt}
              className={`p-2 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                isTilted ? 'bg-sky-500/25 text-sky-300' : 'text-[var(--text-muted)] hover:text-white'
              }`}
              title="Toggle 3D Horizon Tilt"
            >
              <Box className="w-4 h-4" />
            </button>
            <button
              id="btn-toggle-spin"
              onClick={() => setAutoRotate((r) => !r)}
              className={`p-2 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                autoRotate && isGlobe
                  ? 'bg-amber-500/22 text-amber-300'
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
              title={autoRotate ? 'Pause 3D Globe Rotation' : 'Rotate 3D Globe'}
            >
              <RotateCw className={`w-4 h-4 ${autoRotate && isGlobe ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
            </button>
          </div>
        )}

        {/* Map style picker */}
        <div className="relative">
          <button
            id="btn-map-layers"
            onClick={() => setStyleMenuOpen((v) => !v)}
            className={`glass-panel p-2.5 rounded-2xl flex items-center justify-center transition-colors cursor-pointer ${
              styleMenuOpen ? 'text-sky-400 border-sky-400/50' : 'text-[var(--text-secondary)]'
            }`}
            title="Colorful Map Styles & Borders"
          >
            <Layers className="w-4 h-4" />
          </button>

          {styleMenuOpen && (
            <div className="glass-panel absolute right-full mr-2 top-0 rounded-2xl p-2 w-44 flex flex-col gap-1">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Map Style
              </div>
              {(['satellite', 'standard', 'terrain', 'dark'] as MapStyle[]).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    onChangeMapStyle(s);
                    setStyleMenuOpen(false);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-medium text-left flex items-center gap-2 cursor-pointer ${
                    mapStyle === s
                      ? 'bg-sky-500/22 text-sky-300'
                      : 'text-[var(--text-secondary)] hover:bg-slate-500/15'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{STYLE_CONFIG[s].label}</span>
                </button>
              ))}
              <div className="my-1 border-t border-[var(--border-subtle)]" />
              <button
                onClick={onToggleBoundaries}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium text-left flex items-center justify-between cursor-pointer ${
                  showBoundaries ? 'text-sky-300' : 'text-[var(--text-muted)]'
                }`}
              >
                <span>Borders</span>
                <span className="text-[10px] uppercase">{showBoundaries ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Zoom & Reset */}
        {mapEngine === 'globe' && (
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
              aria-label="Reset 3D Earth view"
              title="Reset to 3D Earth View"
            >
              <Compass className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Temperature color scale legend OR live radar player */}
      {overlayLayer === 'temperature' && (
        <div className="fixed bottom-[82px] left-3 sm:left-4 z-[600] glass-panel rounded-2xl px-3 py-2 pointer-events-auto">
          <div className="flex items-center justify-between gap-4 mb-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Thermal Scale
            </span>
            <span className="font-mono-num text-[9px] text-[var(--text-muted)]">
              3D Live Grid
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
