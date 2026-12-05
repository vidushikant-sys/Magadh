#!/usr/bin/env python3
"""Download REAL Bihar district boundaries into data/boundaries/bihar_districts.geojson.

  python scripts/fetch_boundaries.py --source gadm   # no login needed (GADM 4.1, non-commercial licence)
  python scripts/fetch_boundaries.py --source ee     # from Earth Engine FAO GAUL 2015 (needs EE login, same dataset used for live statistics)

Nothing is invented: the script only filters and (for ee) simplifies official/public boundary data.
"""
import argparse
import io
import json
import os
import sys
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "boundaries" / "bihar_districts.geojson"
GADM_URL = "https://geodata.ucdavis.edu/gadm/gadm4.1/json/gadm41_IND_2.json.zip"


def from_gadm():
    print(f"Downloading {GADM_URL} (large file, please wait)...")
    with urllib.request.urlopen(GADM_URL, timeout=300) as r:
        blob = r.read()
    with zipfile.ZipFile(io.BytesIO(blob)) as z:
        name = [n for n in z.namelist() if n.endswith(".json")][0]
        data = json.loads(z.read(name))
    feats = [f for f in data["features"] if f["properties"].get("NAME_1") == "Bihar"]
    return feats, "GADM 4.1 (https://gadm.org) - free for academic/non-commercial use"


def from_ee():
    import ee
    from dotenv import load_dotenv
    load_dotenv(ROOT / ".env")
    project = os.getenv("EE_PROJECT")
    if not project:
        sys.exit("Set EE_PROJECT in .env first.")
    sa, key = os.getenv("EE_SERVICE_ACCOUNT"), os.getenv("EE_PRIVATE_KEY_FILE")
    ee.Initialize(ee.ServiceAccountCredentials(sa, key) if sa and key else None, project=project)
    fc = ee.FeatureCollection("FAO/GAUL/2015/level2").filter(ee.Filter.eq("ADM1_NAME", "Bihar"))
    fc = fc.map(lambda f: f.setGeometry(f.geometry().simplify(200)))
    return fc.getInfo()["features"], "FAO GAUL 2015 via Google Earth Engine (geometry simplified to 200 m)"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", choices=["gadm", "ee"], default="gadm")
    args = ap.parse_args()
    feats, credit = from_gadm() if args.source == "gadm" else from_ee()
    if not feats:
        sys.exit("No Bihar features found - source layout may have changed.")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"type": "FeatureCollection", "source": credit, "features": feats}), encoding="utf-8")
    names = sorted({(f["properties"].get("NAME_2") or f["properties"].get("ADM2_NAME")) for f in feats})
    print(f"Saved {len(feats)} districts to {OUT}\nSource: {credit}\n{', '.join(names)}")
    if len(feats) != 38:
        print(f"Note: {len(feats)} districts (Bihar has 38). Older datasets predate recent district splits; the app joins by name and reports unmatched ones.")


if __name__ == "__main__":
    main()
