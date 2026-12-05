# MAGADHA ACRELYTICS
### From Ancient Roots to Intelligent Agriculture

Bihar's satellite-powered agricultural intelligence platform: React + Vite frontend, FastAPI backend, Google Earth Engine
(Sentinel-2, Sentinel-1, CHIRPS, MODIS) a Gemini-powered farmer assistant, and **Crop Doctor**: an offline-ready, photo-based crop health check built for farmers on basic phones and weak networks.

> **Read this first**
> * The app works out of the box in **demo mode** (synthetic data, always labelled **DEMO DATA**). Live satellite data needs your own Google Earth Engine account (free for non-commercial use).
> * **Bihar district boundaries are not bundled.** One command downloads real polygons (step 4). Nothing is invented.
> * The chatbot needs your own **Gemini API key** (free tier available). Without it, the page tells you so.

---------------------------------------------------------------------

## 1. What you get

| Page | What it does |
|---|---|
| Dashboard | District count, cropland area, mean NDVI, rainfall, flood overview, latest observation date, 5 charts, stress map |
| Bihar Satellite Map | Real district polygons, names, click/zoom, satellite basemap, NDVI / flood / rainfall / temperature / composite layers, Earth Engine pixel overlays (live), legend, date filter, district panel |
| Crop Health | NDVI map, trend, district comparison, class donut, plain-language interpretation (NDVI is **not** a disease diagnosis) |
| Flood & Waterlogging | Sentinel-1 before/after, estimated extent, permanent vs newly inundated water, district areas, explainable risk classes, monsoon history |
| Rainfall Analytics | CHIRPS monthly bars, seasonal totals, district ranking, map |
| Temperature | MODIS LST trend, hottest districts, thermal map |
| Crop Advisory | Bihar crop calendar + rule-based alerts from the satellite indicators |
| **Crop Doctor** (new) | Photo check (Gemini vision) + offline symptom checker for crop diseases, pests and nutrient problems. See `docs/CROP_DOCTOR.md` |
| AI Kisan Assistant | Gemini chat in simple English via backend only |
| Reports | District summary table, CSV export with dataset metadata, print/PDF |
| Settings | Demo/Live switch, theme, backend health |

## 1b. Quick start (5 minutes)

```bash
# 1) backend
cd backend
python -m venv .venv && source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp ../.env.example ../.env                               # then put your GEMINI_API_KEY inside
uvicorn app.main:app --reload --port 8000

# 2) frontend (new terminal)
cd frontend
npm install
npm run dev                                              # open http://localhost:5173/doctor
```

**One-link deployment** (what the hackathon asks for): `docker build -t magadha . && docker run -p 8080:8080 -e GEMINI_API_KEY=... magadha`
or connect the repo to Render (`render.yaml` is included) or Google Cloud Run. The container serves the API and the website from one URL.

Tests: `cd frontend && npm test` · `python backend/tests/test_doctor.py`

## 2. Folder structure

```
magadha-acrelytics/
  frontend/                 React + Vite + Tailwind + Leaflet + Recharts
    src/components/         reusable UI (map, charts, cards, legend, controls)
    src/pages/              the 10 pages
    src/layouts/            app shell (sidebar, header, footer border)
    src/hooks/              data loading, settings, health
    src/services/api.js     all backend calls
    src/utils/              colours, risk rules, formatting, crop calendar
  backend/
    app/main.py             FastAPI entry
    app/routes/             system, modules (ndvi/flood/rainfall/temperature), chat, reports
    app/services/           ee_client, live_ee (Earth Engine), demo_data, modules (dispatcher), gemini_service, boundaries
    app/schemas/            request/response models
    app/utils/              cache (SQLite), dates, names, risk rules, errors
    app/config/settings.py  environment settings
    tests/                  logic tests
    requirements.txt
  data/boundaries/          bihar_districts.geojson goes here (step 4)
  scripts/                  fetch_boundaries.py, smoke_test.py
  docs/                     architecture + data notes
  .env.example  README.md  .gitignore
```

## 3. Prerequisites

* Python 3.10+  ·  Node.js 18+ (npm)  ·  Internet connection
* Optional for live mode: Google account + Earth Engine access (section 6)
* Optional for chatbot: Gemini API key (section 7)

## 4. Install

```bash
# from the project root
cp .env.example .env                 # Windows: copy .env.example .env

# --- backend
cd backend
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cd ..

# --- Bihar district boundaries (real data, one time)
python scripts/fetch_boundaries.py --source gadm      # no login needed
#   or, after Earth Engine login (section 6):  python scripts/fetch_boundaries.py --source ee

# --- frontend
cd frontend
npm install
cd ..
```

`--source gadm` downloads GADM 4.1 (free for academic / non-commercial use; check licence for commercial use).
You can also place your own GeoJSON at `data/boundaries/bihar_districts.geojson` (see `data/boundaries/README.md`).

## 5. Run (two terminals)

```bash
# Terminal 1 - backend
cd backend
uvicorn app.main:app --reload --port 8000

# Terminal 2 - frontend
cd frontend
npm run dev
```

Open http://localhost:5173. API docs: http://localhost:8000/docs.
Check everything with the backend running: `python scripts/smoke_test.py`.

## 6. Google Earth Engine setup (one time, for live data)

1. Sign in at https://earthengine.google.com and register for Earth Engine (choose non-commercial / research / commercial as appropriate; approval can take a short while).
2. Create or choose a **Google Cloud project**, enable the **Earth Engine API** for it, and make sure the project is registered for Earth Engine use. Note the **project ID**.
3. Put it in `.env`: `EE_PROJECT=your-project-id`
4. Authenticate, either:
   * **Personal login (simplest, local use):** `earthengine authenticate` (installed with `earthengine-api`), or
   * **Service account (servers):** create a service account in the project, grant it Earth Engine access, download its JSON key, register the account for Earth Engine, then set `EE_SERVICE_ACCOUNT=name@project.iam.gserviceaccount.com` and `EE_PRIVATE_KEY_FILE=/path/key.json`. Never commit the key (`.gitignore` already excludes `*.json.key`; keep keys outside the repo).
5. In `.env` set `DATA_MODE=live` (or use Settings → Live in the browser) and restart the backend.
6. Verify: open **Settings** → “Google Earth Engine” should be green, or `curl localhost:8000/api/health`.

### Datasets used

| Purpose | Earth Engine dataset | Resolution |
|---|---|---|
| NDVI, true colour | `COPERNICUS/S2_SR_HARMONIZED` (SCL cloud mask, scene cloud < 60 %, median composite, NDVI = (B8-B4)/(B8+B4)) | 10 m |
| Flood / waterlogging | `COPERNICUS/S1_GRD` (IW, VV, speckle filter, before/after change detection) | 10 m |
| Permanent water, terrain | `JRC/GSW1_4/GlobalSurfaceWater`, `USGS/SRTMGL1_003` | 30 m |
| Rainfall | `UCSB-CHG/CHIRPS/DAILY` | 0.05° |
| Temperature | `MODIS/061/MOD11A2` (LST_Day_1km) | 1 km |
| District statistics | `FAO/GAUL/2015/level2` (Bihar) | vector |
| Cropland area | `ESA/WorldCover/v200` class 40 | 10 m |

Live responses include dataset name, latest observation date, resolution, scene counts and notes. Districts with no valid
pixels return “No data” (never estimated). Results are cached in SQLite for up to 3 hours (`data/cache.sqlite3`).

### How flood estimation works (and its limits)
Sentinel-1 VV backscatter is median-filtered; **water** = VV < −16 dB. **Newly inundated** = water in the event window, not water in the
60-day reference window, ≥ 3 dB darker, outside JRC permanent water (seasonality ≥ 10 months), slope < 5°, and not an isolated speckle patch.
**Permanent water** = water in both windows or JRC permanent water. Risk classes use the share of district area newly inundated:
< 1 % Low · 1–3 % Moderate · 3–8 % High · ≥ 8 % Very high. This is a **satellite estimate, not an official flood map**; radar can miss flooding under dense
vegetation or in built-up areas and can misflag smooth surfaces.

## 7. Gemini setup (AI Kisan Assistant)

1. Create a key at https://aistudio.google.com/apikey
2. Put it in `.env`: `GEMINI_API_KEY=...` (optionally `GEMINI_MODEL`)
3. Restart the backend. The key stays on the server; the browser only talks to `/api/chat`.
If the key is missing the Assistant page shows a configuration notice and the API returns a clear 503.

## 8. Environment variables (`.env`)

| Variable | Meaning |
|---|---|
| `DATA_MODE` | `demo` (default) or `live` |
| `EE_PROJECT` | Google Cloud project registered for Earth Engine |
| `EE_SERVICE_ACCOUNT`, `EE_PRIVATE_KEY_FILE` | Optional service-account auth |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Chatbot |
| `CORS_ORIGINS` | Allowed frontend origins |
| `BOUNDARY_FILE` | Path to the boundary GeoJSON |
| `CACHE_DB`, `CACHE_TTL_HOURS` | SQLite cache |

## 9. Demo vs live

* **Demo:** synthetic, deterministic values shaped like seasonal patterns. Every response is `mode: "demo"`, dataset text says **DEMO DATA (synthetic)**, and every page shows an amber **DEMO DATA** badge. CSV files say so in their header.
* **Live:** computed by Earth Engine; badge is green **LIVE SATELLITE DATA**.
* Switch globally with `DATA_MODE` in `.env`, or per browser in **Settings**. Asking for live without a working Earth Engine connection gives an error with the fix, never silent demo data.

## 10. Troubleshooting

| Symptom | Fix |
|---|---|
| “Cannot reach the backend” | Start `uvicorn` in `backend/`; check port 8000 |
| Map says boundary file not found | `python scripts/fetch_boundaries.py --source gadm` |
| Grey districts on map / “no matching data row” | District names differ between boundary file and GAUL; aliases are in `backend/app/utils/names.py` — add any missing alias |
| Fewer/more than 38 districts | Older boundary datasets predate Bihar's latest changes; use a newer file |
| Earth Engine init failed | Check `EE_PROJECT`, run `earthengine authenticate`, confirm the project is registered for Earth Engine |
| Live request slow or times out | Shorten the date range; first calls compute statewide statistics (later calls are cached) |
| “No cloud-free Sentinel-2 scenes” | Widen the date range (monsoon clouds) |
| Not enough Sentinel-1 scenes | Use an event window of ≥ 12 days; check the reference window has data |
| `FAO/GAUL/2015/level2` unavailable | Google may retire assets; change `GAUL` in `live_ee.py` to a current district boundary asset |
| Gemini 502/403 | Check key and `GEMINI_MODEL` name |

## 11. Database note
A lightweight SQLite cache is used for development. PostgreSQL/PostGIS is not required; it can be added later for storing
boundaries and historical statistics (the cache layer in `backend/app/utils/cache.py` is the integration point).

## 12. Testing status
See `docs/TESTING.md` for exactly what has and has not been verified in the build environment.

## Credits & licences
Basemap imagery © Esri and contributors; map data © OpenStreetMap contributors; district boundaries per the source you choose
(GADM / FAO GAUL); Copernicus Sentinel data; CHIRPS (UCSB CHC); MODIS (NASA). Fonts via Google Fonts.
