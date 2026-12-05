"""Single entry point: picks demo vs live, validates, caches, and stamps every response with its data mode."""
from datetime import date, datetime, timedelta, timezone

from app.config.settings import settings
from app.services import demo_data, live_ee
from app.services.ee_client import require_ee
from app.utils import cache
from app.utils.dates import parse_range
from app.utils.errors import DataUnavailable

MODULES = {"ndvi": "ndvi", "rainfall": "rainfall", "temperature": "temperature", "flood": "flood"}


def resolve_mode(requested: str | None) -> str:
    mode = (requested or settings.data_mode or "demo").lower()
    if mode not in ("demo", "live"):
        raise DataUnavailable("mode must be 'demo' or 'live'.", status=422)
    return mode


def get_module(module: str, mode: str | None, start: str | None, end: str | None, district: str | None = None,
               ref_start: str | None = None, ref_end: str | None = None) -> dict:
    if module not in MODULES:
        raise DataUnavailable(f"Unknown module '{module}'.", status=404)
    mode = resolve_mode(mode)
    default_days = 24 if module == "flood" else 180
    try:
        s, e = parse_range(start, end, default_days)
    except ValueError as exc:
        raise DataUnavailable(str(exc), status=422)
    params = {"mode": mode, "s": s, "e": e, "d": district, "rs": ref_start, "re": ref_end}
    hit = cache.get(f"mod2:{module}", params, min(settings.cache_ttl_hours, 3)) if mode == "live" else None
    if hit:
        return hit
    if mode == "demo":
        data = getattr(demo_data, module)(s, e, district)
    else:
        require_ee()
        fn = getattr(live_ee, module)
        data = fn(s, e, district, ref_start, ref_end) if module == "flood" else fn(s, e, district)
    data["mode"] = mode
    data["meta"]["generated_at"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    data["meta"].setdefault("start", s)
    data["meta"].setdefault("end", e)
    if mode == "live":
        cache.put(f"mod2:{module}", params, data)
    return data


def flood_history(mode: str | None) -> dict:
    mode = resolve_mode(mode)
    if mode == "demo":
        series = [{"year": y, "water_pct": round(3 + 2.5 * demo_data._rng("hist", y).random(), 2)} for y in range(2017, date.today().year + 1)]
        return {"mode": "demo", "meta": {**demo_data.DEMO_META, "title": "Monsoon surface-water history (demo)", "note": "Synthetic values for interface preview."},
                "series": series}
    cached = cache.get("flood_history2", {}, 24)
    if cached:
        return cached
    data = live_ee.flood_history()
    data["mode"] = "live"
    cache.put("flood_history2", {}, data)
    return data
