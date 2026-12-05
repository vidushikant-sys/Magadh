from fastapi import APIRouter, Query

from app.services import modules

router = APIRouter(prefix="/api", tags=["satellite modules"])


def _q(module, mode, start, end, district, ref_start=None, ref_end=None):
    return modules.get_module(module, mode, start, end, district, ref_start, ref_end)


@router.get("/ndvi")
def ndvi(mode: str | None = None, start: str | None = None, end: str | None = None, district: str | None = Query(None)):
    return _q("ndvi", mode, start, end, district)


@router.get("/rainfall")
def rainfall(mode: str | None = None, start: str | None = None, end: str | None = None, district: str | None = Query(None)):
    return _q("rainfall", mode, start, end, district)


@router.get("/temperature")
def temperature(mode: str | None = None, start: str | None = None, end: str | None = None, district: str | None = Query(None)):
    return _q("temperature", mode, start, end, district)


@router.get("/flood")
def flood(mode: str | None = None, start: str | None = None, end: str | None = None, district: str | None = Query(None),
          ref_start: str | None = None, ref_end: str | None = None):
    return _q("flood", mode, start, end, district, ref_start, ref_end)


@router.get("/flood/history")
def flood_history(mode: str | None = None):
    return modules.flood_history(mode)
