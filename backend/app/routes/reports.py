import csv
import io

from fastapi import APIRouter
from fastapi.responses import Response

from app.services import modules
from app.utils.errors import DataUnavailable

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/csv")
def district_csv(module: str, mode: str | None = None, start: str | None = None, end: str | None = None):
    if module not in modules.MODULES:
        raise DataUnavailable("module must be one of ndvi, rainfall, temperature, flood", status=422)
    data = modules.get_module(module, mode, start, end)
    meta = data["meta"]
    buf = io.StringIO()
    for k in ("title", "dataset", "resolution", "observation_date", "start", "end"):
        buf.write(f"# {k}: {meta.get(k)}\n")
    buf.write(f"# data_mode: {data['mode'].upper()}{' (SYNTHETIC DEMO DATA)' if data['mode'] == 'demo' else ''}\n")
    rows = data["districts"]
    w = csv.DictWriter(buf, fieldnames=list(rows[0].keys()) if rows else ["district"])
    w.writeheader()
    w.writerows(rows)
    name = f"magadha_{module}_{data['mode']}_{meta['start']}_{meta['end']}.csv"
    return Response(buf.getvalue(), media_type="text/csv", headers={"Content-Disposition": f'attachment; filename="{name}"'})
