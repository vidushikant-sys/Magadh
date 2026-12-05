# Architecture

Browser (React) → `/api/*` (Vite proxy in dev) → FastAPI → either `demo_data.py` or `live_ee.py` (Google Earth Engine).

* `services/modules.py` is the single dispatcher: resolves demo/live, validates dates, caches live results, stamps `mode` and `generated_at`.
* All modules return the same shape: `{mode, meta{title,dataset,resolution,observation_date,scenes_used,start,end,note}, trend[], districts[], tiles{}, legend}` so pages work identically in both modes.
* District rows carry `key` (normalised name, `utils/names.py`) used to join statistics with boundary polygons from different sources.
* Risk rules live in `backend/app/utils/risk.py` and are mirrored in `frontend/src/utils/risk.js`.
* Errors: `DataUnavailable` → JSON `{error, hint}`; unexpected errors never leak stack traces.
* Secrets are read only from environment variables on the server.
