# WORLD WEATHER 360

**Global Weather & Temperature Monitoring Platform (Progressive Web App)**

WORLD WEATHER 360 is a real-time, mobile-first Progressive Web App built with React, TypeScript, Vite, Tailwind CSS, Recharts, and real meteorological data providers. It is engineered to run smoothly on Android phones, iPhones, tablets, and desktop browsers, with a scalable architecture ready for future native Flutter Android and iOS builds.

---

## Core Features Implemented

- **Interactive World Map (Dual-Engine)**:
  - **Genuine Google Maps JavaScript API** integration automatically activates when `VITE_GOOGLE_MAPS_API_KEY` is provided (Dark, Standard, Satellite, Terrain views + GeoJSON `Data` layer).
  - **Seamless Interactive Leaflet Fallback** (CARTO Dark, OpenStreetMap Standard, Esri World Imagery Satellite, OpenTopoMap Terrain) works immediately with zero API keys or billing required.
  - Real **Natural Earth 110m GeoJSON country boundaries** via `world-atlas` & `topojson-client`.
  - Tap/click anywhere on the globe to fetch live weather for those exact coordinates via Open-Meteo + Nominatim reverse geocoding.
- **Global Live Temperature System**:
  - Zoom-aware markers (major global hubs at low zoom; regional stations revealed as you zoom in) to prevent label overlap.
  - All temperatures are fetched live in batches from the **Open-Meteo API**.
- **Temperature Heatmap Overlay**:
  - Real Open-Meteo global lat/lon sampling grid rendered as a synchronized HTML5 `<canvas>` thermal overlay.
  - Scientific color ramp: Deep blue (very cold) -> Light blue (cold) -> Green (moderate) -> Yellow (warm) -> Orange (hot) -> Red (extremely hot).
  - °C / °F switching.
- **Live Animated Precipitation Radar**:
  - Powered by **RainViewer Live Radar API** (`api.rainviewer.com/public/weather-maps.json`) with Play, Pause, Previous, Next, interactive timeline slider, and timestamps.
- **City Weather Dashboard**:
  - Current temperature, feels-like, high/low, humidity, wind speed & compass direction, gusts, atmospheric pressure, visibility estimate, UV index, cloud coverage, precipitation breakdown, sunrise & sunset.
  - Horizontal 24-hour forecast cards, Recharts temperature trend chart, and expandable 7-day forecast (clearly marked as predictions).
  - Data freshness timestamp and provider disclosure (`fresh` vs `cached`).
- **Country-Wise & India State-Wise Monitoring**:
  - Dedicated Explorer with **all 28 Indian states and 8 union territories** (e.g., Madhya Pradesh -> Bhopal, Indore, Jabalpur, Gwalior, Ujjain) plus major world countries.
  - Live batch weather fetched for each state/country with honest methodological notes distinguishing sampled city summaries from spatially weighted national averages.
- **Forecast, Analytics & Weather Comparison**:
  - Interactive Recharts graphs for hourly temperature vs feels-like, rainfall probability, humidity, wind speed, and 7-day high/low ranges.
  - Side-by-side comparison table and 7-day predicted high temperature chart for up to **5 locations**.
- **Official Weather Alert Centre**:
  - Verified active warnings streamed from **NOAA / National Weather Service API** (US & territories) with severity filtering (`Extreme`, `Severe`, `Moderate`, `Minor`).
  - Honest global coverage notice with direct links to IMD India, MeteoAlarm Europe, and WMO Severe Weather Centre.
- **Favourites (Guest Mode) & Preferences**:
  - Save/remove favourite locations persisted in `localStorage`.
  - Dark & Light theme switcher, °C/°F unit switcher, and local notification preference toggles.
- **Location Detection**:
  - Explicit permission-based geolocation button with graceful fallback to manual search if permission is denied.
- **Installable PWA**:
  - Web app manifest (`vite-plugin-pwa`), custom SVG icon, Workbox runtime caching for Open-Meteo APIs, and `public/offline.html` fallback page.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Mapping | Google Maps JavaScript API + Leaflet / CARTO / Esri / OpenTopoMap |
| Boundaries | Natural Earth 110m TopoJSON (`world-atlas`, `topojson-client`) |
| Weather Data | Open-Meteo Forecast API & Open-Meteo Geocoding API |
| Radar | RainViewer Public Radar Tiles API |
| Alerts | NOAA / National Weather Service Active Alerts API |
| Charts | Recharts |
| Icons | Lucide React |
| PWA | `vite-plugin-pwa` (Workbox) |

---

## Getting Started (Local / Cloud Dev)

```bash
npm install
cp .env.example .env
npm run dev
```

For production build & preview:

```bash
npm run build
npm run preview
```

---

## Environment Configuration (`.env`)

Copy `.env.example` to `.env`:

```env
# Optional: Genuine Google Maps Platform integration
VITE_GOOGLE_MAPS_API_KEY=
VITE_GOOGLE_MAPS_MAP_ID=

# Open-Meteo (default free tier requires no API key)
VITE_OPEN_METEO_API_BASE=https://api.open-meteo.com/v1
VITE_OPEN_METEO_GEOCODING_BASE=https://geocoding-api.open-meteo.com/v1

# Optional: Supabase (for future cloud-synced user accounts)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

> **Security**: Never commit `.env` to version control. Always restrict your Google Maps API key in Google Cloud Console by HTTP referrer (web domain) and limit it strictly to **Maps JavaScript API**, **Places API**, and **Geocoding API**.

---

## Google Maps Platform Setup Instructions

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project and enable **Billing**.
3. Enable these APIs:
   - **Maps JavaScript API**
   - **Places API** (optional, for Places autocomplete)
   - **Geocoding API** (optional)
4. Under **APIs & Services → Credentials**, create an API key.
5. Apply **Application restrictions → HTTP referrers** (add your Vercel/Firebase domain and `http://localhost:5173/*` for testing).
6. Apply **API restrictions** to allow only the enabled Maps APIs.
7. Paste the key into `VITE_GOOGLE_MAPS_API_KEY` in `.env` and restart the dev server.

---

## Deployment

### Vercel
1. Push this repository to GitHub.
2. Import it in [Vercel](https://vercel.com/).
3. Framework preset: **Vite** | Build command: `npm run build` | Output directory: `dist`.
4. Add environment variables from `.env.example` in Vercel project settings.

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # public directory: dist, single-page app: Yes
npm run build
firebase deploy
```

---

## Data Limitations & Honesty Disclosure

- **Open-Meteo** provides high-resolution numerical weather prediction model outputs (not physical airport METAR gauges). All hourly/daily forecasts are clearly labeled as predictions.
- **Global Severe Weather Alerts**: NOAA/NWS provides free real-time official alerts for the United States & territories. Integrating IMD (India), JMA (Japan), or Met Office (UK) warnings programmatically requires agency-specific API agreements or authorized CAP feeds.
- **Radar**: RainViewer provides global precipitation radar composites where ground/satellite radar coverage exists.
- **National/State Averages**: High/low readouts on country and state dashboards reflect only the sampled cities listed — not spatially weighted meteorological averages.

---

## Native Mobile Roadmap (Flutter)

The API normalization layer (`Open-Meteo` + `RainViewer` + `NOAA/NWS`) is backend-agnostic and can be reused directly by a native mobile client.

### Android (Flutter)
1. Initialize Flutter project (`flutter create ww360_mobile`).
2. Add `google_maps_flutter`, `geolocator`, `http`, `fl_chart`, `flutter_local_notifications`.
3. Configure Google Maps API key in `android/app/src/main/AndroidManifest.xml` (restricted to Android package name & SHA-1).
4. Add `ACCESS_FINE_LOCATION` and `ACCESS_COARSE_LOCATION` runtime permission prompts.
5. Build signed AAB (`flutter build appbundle --release`) for Google Play.

### iOS (Flutter)
1. Configure Google Maps API key in `ios/Runner/AppDelegate.swift` (restricted to iOS Bundle ID).
2. Add `NSLocationWhenInUseUsageDescription` in `ios/Runner/Info.plist`.
3. Configure APNs / Firebase Cloud Messaging for optional severe weather alerts.
4. Build and archive via Xcode for App Store Connect.

*(Native Flutter builds are planned roadmap items and are not yet compiled.)*
