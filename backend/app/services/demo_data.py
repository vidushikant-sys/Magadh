"""DEMO DATA ONLY. Synthetic, deterministic values shaped like real seasonal patterns.
Nothing here is a satellite observation. Every response built from this module carries mode='demo'."""
import hashlib
from datetime import date

import numpy as np

from app.services.boundaries import DISTRICTS
from app.utils.dates import month_windows
from app.utils.names import district_key
from app.utils.risk import flood_class, ndvi_class

MONTHLY_RAIN = {1: 12, 2: 15, 3: 12, 4: 20, 5: 60, 6: 160, 7: 310, 8: 290, 9: 210, 10: 70, 11: 8, 12: 5}   # mm, plausible shape
MONTHLY_NDVI = {1: .52, 2: .50, 3: .46, 4: .38, 5: .34, 6: .40, 7: .58, 8: .70, 9: .74, 10: .66, 11: .56, 12: .54}
MONTHLY_LST = {1: 18, 2: 22, 3: 29, 4: 36, 5: 39, 6: 37, 7: 33, 8: 32, 9: 32, 10: 29, 11: 23, 12: 18}  # deg C (day)

DEMO_META = {
    "dataset": "DEMO DATA (synthetic) - not a satellite observation",
    "resolution": "n/a",
    "observation_date": None,
}


def _rng(*parts) -> np.random.Generator:
    h = hashlib.sha256("|".join(map(str, parts)).encode()).digest()
    return np.random.default_rng(int.from_bytes(h[:8], "big"))


def _district_bias(name: str, salt: str) -> float:
    return float(_rng(name, salt).normal(0, 1))


def _months(start, end):
    return [(w, date.fromisoformat(w[0])) for w in month_windows(start, end)]


def _trend(table, start, end, scale, salt, nd=2, district=None):
    out = []
    for (a, _b), d in _months(start, end):
        base = table[d.month]
        noise = float(_rng(salt, district or "state", a).normal(0, scale))
        out.append({"label": d.strftime("%b %Y"), "date": a, "value": round(base + noise, nd)})
    return out


def _last_month(start, end):
    return _months(start, end)[-1][1].month


def ndvi(start, end, district=None):
    m = _last_month(start, end)
    rows = []
    for i, n in enumerate(DISTRICTS):
        v = float(np.clip(MONTHLY_NDVI[m] + 0.05 * _district_bias(n, "ndvi"), 0.1, 0.9))
        area = 600 + 2400 * float(_rng(n, "area").random())
        rows.append({"district": n, "key": district_key(n), "ndvi": round(v, 3), "class": ndvi_class(v),
                     "cropland_km2": round(area)})
    return {"meta": {**DEMO_META, "title": "NDVI (demo)"}, "trend": _trend(MONTHLY_NDVI, start, end, .02, "ndvi", 3, district),
            "districts": rows, "tiles": {}, "legend": "ndvi"}


def rainfall(start, end, district=None):
    rows = []
    months = _months(start, end)
    for n in DISTRICTS:
        tot = sum(MONTHLY_RAIN[d.month] * (1 + 0.15 * _district_bias(n, "rain")) for _w, d in months)
        rows.append({"district": n, "key": district_key(n), "rainfall_mm": round(tot, 1)})
    return {"meta": {**DEMO_META, "title": "Rainfall (demo)"},
            "trend": _trend(MONTHLY_RAIN, start, end, 25, "rain", 1, district), "districts": rows, "tiles": {}, "legend": "rain"}


def temperature(start, end, district=None):
    m = _last_month(start, end)
    rows = [{"district": n, "key": district_key(n),
             "lst_c": round(MONTHLY_LST[m] + 1.2 * _district_bias(n, "lst"), 1)} for n in DISTRICTS]
    return {"meta": {**DEMO_META, "title": "Land surface temperature (demo)"},
            "trend": _trend(MONTHLY_LST, start, end, 1.0, "lst", 1, district), "districts": rows, "tiles": {}, "legend": "lst"}


def flood(start, end, district=None):
    rows = []
    for n in DISTRICTS:
        b = _district_bias(n, "flood")
        pct = float(max(0, 2.2 + 2.8 * b)) if n in {"Darbhanga", "Madhubani", "Supaul", "Saharsa", "Katihar", "Purnia", "Muzaffarpur",
                                                    "Sitamarhi", "Khagaria", "Begusarai", "Araria", "Kishanganj", "Madhepura", "Samastipur"} else float(max(0, 0.3 + 0.5 * b))
        area = 2000 + 1500 * float(_rng(n, "dist-area").random())
        rows.append({"district": n, "key": district_key(n), "flood_pct": round(pct, 2),
                     "flooded_km2": round(area * pct / 100, 1), "permanent_water_km2": round(area * 0.015, 1),
                     "class": flood_class(pct)})
    return {"meta": {**DEMO_META, "title": "Flood extent (demo)"}, "trend": [], "districts": rows, "tiles": {}, "legend": "flood",
            "event": {"before": None, "after": None}}
