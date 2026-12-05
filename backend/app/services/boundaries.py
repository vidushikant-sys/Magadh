"""Bihar district boundaries: loaded from data/boundaries/bihar_districts.geojson (real data, never invented)."""
import json

from app.config.settings import settings
from app.utils.errors import DataUnavailable
from app.utils.names import district_key

NAME_PROPS = ("district", "DISTRICT", "NAME_2", "ADM2_NAME", "dtname", "DISTRICT_N", "Dist_Name", "shapeName", "name")

DISTRICTS = [
    "Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar", "Darbhanga",
    "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria",
    "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada",
    "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi",
    "Siwan", "Supaul", "Vaishali", "West Champaran",
]  # Bihar's 38 districts (names only - used for demo rows and joining; geometry always comes from the GeoJSON)


def _name_of(props: dict) -> str:
    for p in NAME_PROPS:
        if props.get(p):
            return str(props[p])
    return ""


def load_boundaries() -> dict:
    f = settings.boundary_file
    if not f.exists():
        raise DataUnavailable(
            f"Bihar district boundary file not found: {f.name}",
            status=404,
            hint="Run `python scripts/fetch_boundaries.py` (see README, step 'Boundaries').",
        )
    data = json.loads(f.read_text(encoding="utf-8"))
    feats = []
    for ft in data.get("features", []):
        props = dict(ft.get("properties") or {})
        name = _name_of(props)
        if not name:
            continue
        props["district"] = name
        props["key"] = district_key(name)
        feats.append({"type": "Feature", "properties": props, "geometry": ft["geometry"]})
    if not feats:
        raise DataUnavailable("Boundary file has no usable district features.", status=422)
    return {"type": "FeatureCollection", "features": feats}
