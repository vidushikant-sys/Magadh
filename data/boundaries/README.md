# Bihar district boundaries

This folder must contain `bihar_districts.geojson` (real district polygons). It is **not bundled** because
the build environment had no internet access and district geometry must never be invented.

Create it with one command from the project root:

    python scripts/fetch_boundaries.py --source gadm     # no login
    python scripts/fetch_boundaries.py --source ee       # needs Earth Engine login

Or drop in your own GeoJSON (e.g. Survey of India / Census 2011 / datameet). Each feature needs a district-name
property such as `district`, `NAME_2`, `ADM2_NAME`, `DISTRICT` or `dtname`.
