# What was and was not tested

The project was built in a sandbox **without internet access** (no `pip install`, no `npm install`, no Earth Engine, no Gemini).

## Verified
* All Python files compile (`python -m compileall backend/app scripts`).
* Backend logic runs: demo data for all four modules (38 districts, deterministic, labelled DEMO), risk/classification rules, district-name aliasing, boundary loader (with a throwaway fixture; real boundaries are not bundled), live mode refusing cleanly when Earth Engine is unavailable. `backend/tests/test_logic.py` passes.
* All 60+ frontend source files parse as JSX and every local import resolves (bundled with esbuild, third-party packages treated as external).

## NOT verified (please run on your machine)
* `npm install` / `npm run dev` / `vite build`, Tailwind output, and visual layout/responsiveness on desktop, tablet, mobile.
* FastAPI server start-up and HTTP endpoints (use `python scripts/smoke_test.py` while it runs).
* Leaflet map rendering, Recharts charts, navigation in a real browser.
* **All Earth Engine code (`live_ee.py`)**: it compiles but has never run against Google's servers. Expect to fix small issues on first live run (asset names, band names, memory/timeouts on statewide reductions).
* Gemini chat and Crop Doctor photo check against the real API (the backend logic, guardrails and offline checker ARE unit tested: `npm test`, `python backend/tests/test_doctor.py`).
* Lucide icon names against the installed version.

Report any error text and it can be fixed quickly.
