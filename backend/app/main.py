"""MAGADHA ACRELYTICS - FastAPI application entry point.
Run from the backend/ folder:  uvicorn app.main:app --reload --port 8000"""
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config.settings import settings
from app.routes import chat, doctor, modules, reports, system
from app.utils.errors import DataUnavailable

app = FastAPI(title="MAGADHA ACRELYTICS API", version="1.0.0",
              description="Bihar satellite-powered agricultural intelligence (Google Earth Engine + demo mode).")

app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_methods=["*"], allow_headers=["*"])


@app.exception_handler(DataUnavailable)
async def data_unavailable_handler(_: Request, exc: DataUnavailable):
    return JSONResponse(status_code=exc.status, content={"error": exc.message, "hint": exc.hint})


@app.exception_handler(Exception)
async def unexpected_handler(_: Request, exc: Exception):
    # Never leak stack traces or credentials to the browser.
    return JSONResponse(status_code=500, content={"error": f"Unexpected server error: {type(exc).__name__}", "hint": "Check the backend console log."})


for r in (system.router, modules.router, chat.router, doctor.router, reports.router):
    app.include_router(r)

# One-link deployment: when the frontend has been built (npm run build), FastAPI serves it too.
DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if (DIST / "index.html").exists():
    if (DIST / "assets").exists():
        app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def single_page_app(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        target = (DIST / full_path).resolve()
        if full_path and target.is_file() and DIST.resolve() in target.parents:
            no_cache = {"Cache-Control": "no-cache"} if target.name in ("sw.js", "manifest.webmanifest") else None
            return FileResponse(target, headers=no_cache)
        return FileResponse(DIST / "index.html", headers={"Cache-Control": "no-cache"})
