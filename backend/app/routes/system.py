from fastapi import APIRouter

from app.config.settings import ENV_FILE, ENV_FILE_FOUND, settings
from app.services import boundaries, ee_client

router = APIRouter(prefix="/api", tags=["system"])


@router.get("/health")
def health():
    return {
        "status": "ok",
        "default_mode": settings.data_mode,
        "earth_engine": ee_client.status(),
        "gemini_configured": bool(settings.gemini_api_key),
        "crop_doctor": bool(settings.gemini_api_key),
        "env_file": {"path": str(ENV_FILE), "found": ENV_FILE_FOUND},
        "boundary_file_present": settings.boundary_file.exists(),
    }


@router.get("/districts")
def districts():
    return {"count": len(boundaries.DISTRICTS), "districts": boundaries.DISTRICTS}


@router.get("/boundaries")
def get_boundaries():
    return boundaries.load_boundaries()
