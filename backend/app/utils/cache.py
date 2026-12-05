"""Tiny SQLite JSON cache (lightweight dev alternative to PostGIS) so repeated Earth Engine calls are cheap."""
import hashlib
import json
import sqlite3
import time

from app.config.settings import settings


def _conn():
    settings.cache_db.parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(settings.cache_db)
    c.execute("CREATE TABLE IF NOT EXISTS cache (k TEXT PRIMARY KEY, v TEXT, ts REAL)")
    return c


def _key(namespace: str, params: dict) -> str:
    raw = namespace + json.dumps(params, sort_keys=True, default=str)
    return hashlib.sha256(raw.encode()).hexdigest()


def get(namespace: str, params: dict, ttl_hours: float | None = None):
    ttl = (ttl_hours if ttl_hours is not None else settings.cache_ttl_hours) * 3600
    try:
        with _conn() as c:
            row = c.execute("SELECT v, ts FROM cache WHERE k=?", (_key(namespace, params),)).fetchone()
        if row and time.time() - row[1] < ttl:
            return json.loads(row[0])
    except Exception:
        pass
    return None


def put(namespace: str, params: dict, value) -> None:
    try:
        with _conn() as c:
            c.execute("REPLACE INTO cache VALUES (?,?,?)", (_key(namespace, params), json.dumps(value), time.time()))
    except Exception:
        pass
