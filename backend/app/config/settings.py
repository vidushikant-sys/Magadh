"""Central configuration. All secrets come from environment variables (.env)."""
import os
from pathlib import Path

import io

from dotenv import dotenv_values

ROOT = Path(__file__).resolve().parents[3]
ENV_FILE = ROOT / ".env"


def _read_env_file(path: Path) -> str:
    """Read .env as text. Windows PowerShell 'echo > .env' writes UTF-16: handle it as well as UTF-8 / UTF-8 with BOM."""
    raw = path.read_bytes()
    if raw.startswith((b"\xff\xfe", b"\xfe\xff")):
        return raw.decode("utf-16")
    return raw.decode("utf-8-sig", errors="replace")


ENV_FILE_FOUND = ENV_FILE.exists()
if ENV_FILE_FOUND:
    for _k, _v in dotenv_values(stream=io.StringIO(_read_env_file(ENV_FILE))).items():
        if _v is not None and _v.strip():
            os.environ[_k.strip()] = _v.strip().strip('"').strip("'")  # values in the file win over stale system variables


def _path(value: str) -> Path:
    p = Path(value)
    return p if p.is_absolute() else ROOT / p


class Settings:
    data_mode: str = os.getenv("DATA_MODE", "demo").strip().lower()
    ee_project: str = os.getenv("EE_PROJECT", "").strip()
    ee_service_account: str = os.getenv("EE_SERVICE_ACCOUNT", "").strip()
    ee_private_key_file: str = os.getenv("EE_PRIVATE_KEY_FILE", "").strip()
    gemini_api_key: str = (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or "").strip().strip('"').strip("'")
    gemini_model: str = os.getenv("GEMINI_MODEL", "").strip()  # optional: empty = pick automatically
    cors_origins: list = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
    boundary_file: Path = _path(os.getenv("BOUNDARY_FILE", "data/boundaries/bihar_districts.geojson"))
    cache_db: Path = _path(os.getenv("CACHE_DB", "data/cache.sqlite3"))
    cache_ttl_hours: float = float(os.getenv("CACHE_TTL_HOURS", "6"))


settings = Settings()
