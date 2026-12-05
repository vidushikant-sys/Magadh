"""Earth Engine initialisation. Never raises at import time; reports status instead."""
import threading

from app.config.settings import settings
from app.utils.errors import DataUnavailable

_lock = threading.Lock()
_state = {"ready": False, "error": None, "tried": False}


def init_ee() -> dict:
    with _lock:
        if _state["tried"]:
            return dict(_state)
        _state["tried"] = True
        try:
            import ee  # noqa: WPS433
        except ImportError:
            _state["error"] = "earthengine-api is not installed (pip install -r backend/requirements.txt)."
            return dict(_state)
        if not settings.ee_project:
            _state["error"] = "EE_PROJECT is not set in .env."
            return dict(_state)
        try:
            if settings.ee_service_account and settings.ee_private_key_file:
                creds = ee.ServiceAccountCredentials(settings.ee_service_account, settings.ee_private_key_file)
                ee.Initialize(creds, project=settings.ee_project)
            else:
                ee.Initialize(project=settings.ee_project)  # uses `earthengine authenticate` credentials
            _state["ready"] = True
        except Exception as exc:  # auth / permission / network
            _state["error"] = f"Earth Engine initialisation failed: {exc}"
        return dict(_state)


def require_ee():
    st = init_ee()
    if not st["ready"]:
        raise DataUnavailable(
            st["error"] or "Earth Engine is not available.",
            hint="Follow README section 'Google Earth Engine setup', or switch to demo mode.",
        )
    import ee
    return ee


def status() -> dict:
    st = init_ee() if settings.data_mode == "live" else dict(_state)
    return {"ready": st["ready"], "error": st["error"], "attempted": st["tried"]}
