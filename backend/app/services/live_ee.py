
"""LIVE Google Earth Engine processing. Every number returned here is computed by Earth Engine from the real datasets.
Return shapes mirror services/demo_data.py so the frontend can treat both identically."""

from datetime import date, datetime, timedelta, timezone

from app.services.boundaries import load_boundaries
from app.services.ee_client import require_ee
from app.utils.dates import month_windows
from app.utils.errors import DataUnavailable
from app.utils.names import district_key
from app.utils.risk import flood_class, ndvi_class

GAUL = "FAO/GAUL/2015/level2"
S2, S1, CHIRPS, MODIS = (
    "COPERNICUS/S2_SR_HARMONIZED",
    "COPERNICUS/S1_GRD",
    "UCSB-CHG/CHIRPS/DAILY",
    "MODIS/061/MOD11A2",
)
_names_cache: dict = {}

NDVI_PALETTE = [
    "#a50026", "#d73027", "#f46d43", "#fdae61", "#fee08b",
    "#d9ef8b", "#a6d96a", "#66bd63", "#1a9850", "#006837"
]
RAIN_PALETTE = ["#ffffff", "#c6dbef", "#6baed6", "#2171b5", "#08306b"]
LST_PALETTE = ["#313695", "#74add1", "#e0f3f8", "#fee090", "#f46d43", "#a50026"]


# -----------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------

_fc_cache: dict = {}


def _fc(ee):
    """Bihar districts as an Earth Engine FeatureCollection.

    Built from the project's own boundary file (all 38 districts, same shapes the map draws), NOT from
    FAO GAUL 2015, which has only 37 Bihar districts and has no Arwal (Arwal used to show grey for that reason).
    Each feature carries ADM2_NAME so the rest of this module is unchanged.
    """
    if "fc" not in _fc_cache:
        feats = [
            ee.Feature(ee.Geometry(ft["geometry"], None, False), {"ADM2_NAME": ft["properties"]["district"]})
            for ft in load_boundaries()["features"]
        ]
        _fc_cache["fc"] = ee.FeatureCollection(feats)
    return _fc_cache["fc"]


def _gaul_names(ee) -> dict:
    if not _names_cache:
        for n in _fc(ee).aggregate_array("ADM2_NAME").getInfo():
            _names_cache[district_key(n)] = n
    return _names_cache


def _scope(ee, district):
    """Return (feature collection, region geometry) for state or district."""
    fc = _fc(ee)

    if district:
        gaul_name = _gaul_names(ee).get(district_key(district))

        if not gaul_name:
            raise DataUnavailable(
                f"District '{district}' not found in the Earth Engine boundary dataset.",
                status=404
            )

        fc = fc.filter(ee.Filter.eq("ADM2_NAME", gaul_name))

    return fc, fc.geometry()


def _tile(img, vis):
    return img.getMapId(vis)["tile_fetcher"].url_format


def _last_date(ee, col):
    ms = col.aggregate_max("system:time_start").getInfo()

    return (
        datetime.fromtimestamp(ms / 1000, tz=timezone.utc).date().isoformat()
        if ms else None
    )


def _stat_rows(ee, img, fc, reducer, scale, tile_scale=4):
    out = img.reduceRegions(
        collection=fc,
        reducer=reducer,
        scale=scale,
        tileScale=tile_scale
    ).getInfo()

    return out["features"]


def _monthly(ee, start, end, builder, region, scale, band_name):
    """Calculate monthly regional means without indexing empty dictionaries."""
    feats = []

    for a, b in month_windows(start, end):
        img = builder(a, b)

        stats = ee.Dictionary(
            img.reduceRegion(
                reducer=ee.Reducer.mean(),
                geometry=region,
                scale=scale,
                maxPixels=1e10,
                bestEffort=True,
                tileScale=4
            )
        )

        val = stats.get(band_name)

        feats.append(
            ee.Feature(None, {
                "date": a,
                "v": val
            })
        )

    res = ee.FeatureCollection(feats).getInfo()["features"]

    return [
        (f["properties"]["date"], f["properties"].get("v"))
        for f in res
    ]


def _trend(rows, nd):
    out = []

    for d, v in rows:
        dt = date.fromisoformat(d)

        out.append({
            "label": dt.strftime("%b %Y"),
            "date": d,
            "value": None if v is None else round(v, nd)
        })

    return out


# -----------------------------------------------------------------
# Sentinel-2 / NDVI
# -----------------------------------------------------------------

def _s2_collection(ee, a, b, region):

    def mask(img):
        scl = img.select("SCL")

        ok = (
            scl.neq(1)
            .And(scl.neq(3))
            .And(scl.neq(8))
            .And(scl.neq(9))
            .And(scl.neq(10))
            .And(scl.neq(11))
        )

        return (
            img.updateMask(ok)
            .divide(10000)
            .copyProperties(img, ["system:time_start"])
        )

    return (
        ee.ImageCollection(S2)
        .filterBounds(region)
        .filterDate(a, b)
        .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 60))
        .map(mask)
    )


def _ndvi_img(ee, col):
    comp = ee.Image(
        ee.Algorithms.If(
            col.size().gt(0),
            col.median().normalizedDifference(["B8", "B4"]),
            ee.Image.constant(0).selfMask()
        )
    )

    return comp.rename("NDVI")


def ndvi(start, end, district=None):
    ee = require_ee()

    fc, region = _scope(ee, district)
    state_fc, state_region = _fc(ee), _fc(ee).geometry()

    col = _s2_collection(ee, start, end, state_region)
    n = col.size().getInfo()

    if n == 0:
        raise DataUnavailable(
            "No cloud-free Sentinel-2 scenes found for this date range.",
            status=404,
            hint="Widen the date range (monsoon cloud cover can remove most scenes)."
        )

    img = _ndvi_img(ee, col)

    trend = _trend(
        _monthly(
            ee,
            start,
            end,
            lambda a, b: _ndvi_img(
                ee,
                _s2_collection(ee, a, b, region)
            ),
            region,
            1000,
            "NDVI"
        ),
        3
    )

    rows = {
        r["properties"]["ADM2_NAME"]: r["properties"]
        for r in _stat_rows(
            ee, img, state_fc, ee.Reducer.mean(), 500
        )
    }

    crop = {}

    try:
        wc = ee.ImageCollection("ESA/WorldCover/v200").first().eq(40)

        area = (
            ee.Image.pixelArea()
            .divide(1e6)
            .updateMask(wc)
            .rename("crop")
        )

        crop = {
            r["properties"]["ADM2_NAME"]: r["properties"].get("sum")
            for r in _stat_rows(
                ee, area, state_fc, ee.Reducer.sum(), 100, 8
            )
        }

    except Exception:
        crop = {}

    districts = []

    for name, p in rows.items():
        v = p.get("mean")

        districts.append({
            "district": name,
            "key": district_key(name),
            "ndvi": None if v is None else round(v, 3),
            "class": ndvi_class(v),
            "cropland_km2": (
                None if crop.get(name) is None
                else round(crop[name])
            )
        })

    vis = {
        "min": 0,
        "max": 0.9,
        "palette": NDVI_PALETTE
    }

    tiles = {
        "ndvi": _tile(img.clip(state_region), vis),
        "truecolor": _tile(
            col.median().select(["B4", "B3", "B2"]).clip(state_region),
            {"min": 0.02, "max": 0.3}
        )
    }

    meta = {
        "title": "NDVI (Sentinel-2 L2A)",
        "dataset": S2,
        "resolution": "10 m (statistics at 500 m)",
        "observation_date": _last_date(ee, col),
        "scenes_used": n,
        "start": start,
        "end": end,
        "note": (
            "Median composite of cloud-masked scenes (SCL mask, scene cloud < 60%). "
            "NDVI = (B8 - B4) / (B8 + B4). "
            "Districts with no valid pixels show 'No data'. "
            "Cropland area: ESA WorldCover 2021 class 40."
        )
    }

    return {
        "meta": meta,
        "trend": trend,
        "districts": districts,
        "tiles": tiles,
        "legend": "ndvi"
    }


# -----------------------------------------------------------------
# CHIRPS rainfall
# -----------------------------------------------------------------

def _chirps_month(ee, a, b):
    """Return a named precipitation image even when a month has no scenes."""

    col = (
        ee.ImageCollection(CHIRPS)
        .filterDate(a, b)
        .select("precipitation")
    )

    empty = (
        ee.Image.constant(0)
        .rename("precipitation")
        .updateMask(ee.Image.constant(0))
    )

    return ee.Image(
        ee.Algorithms.If(
            col.size().gt(0),
            col.sum(),
            empty
        )
    )


def rainfall(start, end, district=None):
    ee = require_ee()

    fc, region = _scope(ee, district)
    state_fc = _fc(ee)

    col = (
        ee.ImageCollection(CHIRPS)
        .filterDate(
            start,
            (date.fromisoformat(end) + timedelta(days=1)).isoformat()
        )
        .select("precipitation")
    )

    n = col.size().getInfo()

    if n == 0:
        raise DataUnavailable(
            "No CHIRPS data for this date range (CHIRPS has a ~2 day latency).",
            status=404
        )

    total = col.sum()

    trend = _trend(
        _monthly(
            ee,
            start,
            end,
            lambda a, b: _chirps_month(ee, a, b),
            region,
            5566,
            "precipitation"
        ),
        1
    )

    rows = _stat_rows(
        ee,
        total,
        state_fc,
        ee.Reducer.mean(),
        5566,
        2
    )

    districts = [
        {
            "district": r["properties"]["ADM2_NAME"],
            "key": district_key(r["properties"]["ADM2_NAME"]),
            "rainfall_mm": (
                None if r["properties"].get("mean") is None
                else round(r["properties"]["mean"], 1)
            )
        }
        for r in rows
    ]

    tiles = {
        "rainfall": _tile(
            total.clip(_fc(ee).geometry()),
            {
                "min": 0,
                "max": max(
                    100,
                    6 * (
                        date.fromisoformat(end)
                        - date.fromisoformat(start)
                    ).days
                ),
                "palette": RAIN_PALETTE
            }
        )
    }

    meta = {
        "title": "Rainfall (CHIRPS Daily)",
        "dataset": CHIRPS,
        "resolution": "0.05 deg (~5.5 km)",
        "observation_date": _last_date(ee, col),
        "scenes_used": n,
        "start": start,
        "end": end,
        "note": (
            "Accumulated rainfall over the selected range; "
            "monthly values are the area-mean of monthly sums. "
            "CHIRPS blends satellite and station data."
        )
    }

    return {
        "meta": meta,
        "trend": trend,
        "districts": districts,
        "tiles": tiles,
        "legend": "rain"
    }


# -----------------------------------------------------------------
# MODIS LST / Temperature
# -----------------------------------------------------------------


def _lst(ee, a, b):
    col = (
        ee.ImageCollection(MODIS)
        .filterDate(a, b)
        .select("LST_Day_1km")
    )

    # Fully masked fallback image with the same band name.
    # This prevents empty monthly collections from producing 0 bands.
    empty = (
        ee.Image.constant(0)
        .rename("LST_Day_1km")
        .updateMask(ee.Image.constant(0))
    )

    safe_col = col.merge(
        ee.ImageCollection([empty])
    )

    return (
        safe_col.mean()
        .multiply(0.02)
        .subtract(273.15)
        .rename("LST")
    )


def temperature(start, end, district=None):
    ee = require_ee()

    fc, region = _scope(ee, district)
    state_fc = _fc(ee)

    col = (
        ee.ImageCollection(MODIS)
        .filterDate(start, end)
        .select("LST_Day_1km")
    )

    n = col.size().getInfo()

    if n == 0:
        raise DataUnavailable(
            "No MODIS MOD11A2 composites for this date range.",
            status=404
        )

    img = _lst(ee, start, end)

    trend = _trend(
        _monthly(
            ee,
            start,
            end,
            lambda a, b: _lst(ee, a, b),
            region,
            1000,
            "LST"
        ),
        1
    )

    rows = _stat_rows(
        ee, img, state_fc, ee.Reducer.mean(), 1000, 4
    )

    districts = [
        {
            "district": r["properties"]["ADM2_NAME"],
            "key": district_key(r["properties"]["ADM2_NAME"]),
            "lst_c": (
                None if r["properties"].get("mean") is None
                else round(r["properties"]["mean"], 1)
            )
        }
        for r in rows
    ]

    tiles = {
        "lst": _tile(
            img.clip(_fc(ee).geometry()),
            {
                "min": 15,
                "max": 45,
                "palette": LST_PALETTE
            }
        )
    }

    meta = {
        "title": "Land surface temperature (MODIS Terra, daytime)",
        "dataset": MODIS,
        "resolution": "1 km, 8-day composite",
        "observation_date": _last_date(ee, col),
        "scenes_used": n,
        "start": start,
        "end": end,
        "note": (
            "LST_Day_1km x 0.02 - 273.15. "
            "Land surface temperature is not the same as air temperature. "
            "Cloudy pixels are missing in the composites."
        )
    }

    return {
        "meta": meta,
        "trend": trend,
        "districts": districts,
        "tiles": tiles,
        "legend": "lst"
    }


# -----------------------------------------------------------------
# Sentinel-1 flood
# -----------------------------------------------------------------

VV_WATER_DB = -16.0
CHANGE_DB = -3.0


def _s1_mosaic(ee, a, b, region):
    col = (
        ee.ImageCollection(S1)
        .filterBounds(region)
        .filterDate(a, b)
        .filter(ee.Filter.eq("instrumentMode", "IW"))
        .filter(
            ee.Filter.listContains(
                "transmitterReceiverPolarisation",
                "VV"
            )
        )
        .select("VV")
    )

    return col, col.mean().focalMedian(50, "circle", "meters")


def _water_masks(ee, after, before):
    jrc = ee.Image("JRC/GSW1_4/GlobalSurfaceWater")

    jrc_perm = (
        jrc.select("seasonality")
        .unmask(0)
        .gte(10)
    )

    slope_ok = (
        ee.Terrain.slope(
            ee.Image("USGS/SRTMGL1_003")
        ).lt(5)
    )

    w_after = after.lt(VV_WATER_DB)
    w_before = before.lt(VV_WATER_DB)

    permanent = (
        w_before.And(w_after)
        .Or(jrc_perm.And(w_after))
    )

    new = (
        w_after
        .And(w_before.Not())
        .And(after.subtract(before).lt(CHANGE_DB))
        .And(jrc_perm.Not())
        .And(slope_ok)
    )

    new = (
        new.updateMask(
            new.connectedPixelCount(8, True).gte(8)
        ).unmask(0)
    )

    return new.rename("new"), permanent.rename("perm"), slope_ok


def flood(start, end, district=None, ref_start=None, ref_end=None):
    """start/end = event window. Reference defaults to the 60 days before event."""

    ee = require_ee()

    s, e = date.fromisoformat(start), date.fromisoformat(end)

    ref_end = ref_end or (s - timedelta(days=1)).isoformat()

    ref_start = ref_start or (
        date.fromisoformat(ref_end) - timedelta(days=60)
    ).isoformat()

    state_fc, region = _fc(ee), _fc(ee).geometry()

    col_a, after = _s1_mosaic(
        ee, start, (e + timedelta(days=1)).isoformat(), region
    )

    col_b, before = _s1_mosaic(
        ee,
        ref_start,
        (date.fromisoformat(ref_end) + timedelta(days=1)).isoformat(),
        region
    )

    na, nb = col_a.size().getInfo(), col_b.size().getInfo()

    if na == 0 or nb == 0:
        raise DataUnavailable(
            f"Not enough Sentinel-1 scenes (event window: {na}, reference window: {nb}).",
            status=404,
            hint="Use an event window of at least 12 days and make sure the reference period has data."
        )

    new, perm, _slope = _water_masks(ee, after, before)

    stack = (
        ee.Image.pixelArea()
        .divide(1e6)
        .multiply(
            ee.Image.cat([new, perm.unmask(0)])
        )
        .rename(["flooded_km2", "perm_km2"])
    )

    feats = (
        stack.reduceRegions(
            collection=state_fc,
            reducer=ee.Reducer.sum(),
            scale=100,
            tileScale=8
        )
        .map(
            lambda f: f.set(
                "area_km2",
                f.geometry().area(100).divide(1e6)
            )
        )
        .getInfo()["features"]
    )

    districts = []

    for f in feats:
        p = f["properties"]

        area = p.get("area_km2") or 0
        fl = p.get("flooded_km2")

        pct = (
            None if fl is None or not area
            else round(100 * fl / area, 2)
        )

        districts.append({
            "district": p["ADM2_NAME"],
            "key": district_key(p["ADM2_NAME"]),
            "flood_pct": pct,
            "flooded_km2": None if fl is None else round(fl, 1),
            "permanent_water_km2": (
                None if p.get("perm_km2") is None
                else round(p["perm_km2"], 1)
            ),
            "class": flood_class(pct)
        })

    mosaic = (
        ee.ImageCollection([
            perm.selfMask().visualize(palette=["1d4ed8"]),
            new.selfMask().visualize(palette=["e11d48"])
        ]).mosaic()
    )

    gray = {"min": -25, "max": 0}

    tiles = {
        "flood": _tile(mosaic, {}),
        "before": _tile(before.clip(region), gray),
        "after": _tile(after.clip(region), gray)
    }

    meta = {
        "title": "Estimated flood / waterlogging extent (Sentinel-1 SAR)",
        "dataset": S1,
        "resolution": "10 m (statistics at 100 m)",
        "observation_date": _last_date(ee, col_a),
        "scenes_used": na,
        "start": start,
        "end": end,
        "note": (
            f"ESTIMATE from radar, not an official flood map. "
            f"Water = VV < {VV_WATER_DB} dB; newly inundated = water now, "
            f"not water in the reference window ({ref_start} to {ref_end}), "
            f"at least {abs(CHANGE_DB)} dB darker, not JRC permanent water, "
            "slope < 5 deg, speckle-filtered. "
            "Permanent water (blue) = water in both windows or JRC seasonality >= 10 months. "
            "Dense vegetation, urban areas and wind-roughened water can cause errors."
        )
    }

    return {
        "meta": meta,
        "trend": [],
        "districts": districts,
        "tiles": tiles,
        "legend": "flood",
        "event": {
            "before": {
                "start": ref_start,
                "end": ref_end,
                "scenes": nb
            },
            "after": {
                "start": start,
                "end": end,
                "scenes": na
            }
        }
    }


# -----------------------------------------------------------------
# Flood history
# -----------------------------------------------------------------

def flood_history(first_year=2017):
    """Monsoon-season surface-water history outside permanent water."""

    ee = require_ee()

    region = _fc(ee).geometry()

    jrc_perm = (
        ee.Image("JRC/GSW1_4/GlobalSurfaceWater")
        .select("seasonality")
        .unmask(0)
        .gte(10)
    )

    slope_ok = (
        ee.Terrain.slope(
            ee.Image("USGS/SRTMGL1_003")
        ).lt(5)
    )

    feats = []

    for y in range(first_year, date.today().year + 1):
        a, b = f"{y}-07-15", f"{y}-09-15"

        if date.fromisoformat(a) > date.today():
            continue

        _c, img = _s1_mosaic(ee, a, b, region)

        w = (
            img.lt(VV_WATER_DB)
            .And(jrc_perm.Not())
            .And(slope_ok)
        )

        stats = ee.Dictionary(
            w.rename("water").reduceRegion(
                reducer=ee.Reducer.mean(),
                geometry=region,
                scale=200,
                maxPixels=1e10,
                bestEffort=True,
                tileScale=8
            )
        )

        v = stats.get("water")

        feats.append(
            ee.Feature(None, {
                "year": y,
                "v": v
            })
        )

    res = ee.FeatureCollection(feats).getInfo()["features"]

    return {
        "meta": {
            "title": "Monsoon surface-water history (Sentinel-1)",
            "dataset": S1,
            "resolution": "200 m",
            "observation_date": None,
            "note": (
                "Share of Bihar's area that is radar-dark water outside permanent water "
                "between 15 Jul and 15 Sep each year. "
                "A relative proxy for wet-season inundation, not an official flood record."
            )
        },
        "series": [
            {
                "year": f["properties"]["year"],
                "water_pct": (
                    None if f["properties"]["v"] is None
                    else round(100 * f["properties"]["v"], 2)
                )
            }
            for f in res
        ]
    }
