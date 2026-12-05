"""Crop Doctor endpoint: POST /api/crop-doctor"""
import base64
import binascii
import hashlib

from fastapi import APIRouter, Request

from app.schemas.chat import DoctorRequest
from app.services import gemini_service
from app.utils import cache
from app.utils.errors import DataUnavailable
from app.utils.ratelimit import RateLimiter

router = APIRouter(prefix="/api", tags=["crop doctor"])

MAX_IMAGE_BYTES = 2_000_000
# 40 photo checks per client per 10 minutes: plenty for a farmer or a judge, protects the shared API key.
_limiter = RateLimiter(max_calls=40, window_s=600)
_MAGIC = {"image/jpeg": (b"\xff\xd8\xff",), "image/png": (b"\x89PNG",), "image/webp": (b"RIFF",)}


def _client_id(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    return (fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "unknown")) or "unknown"


@router.post("/crop-doctor")
async def crop_doctor(req: DoctorRequest, request: Request):
    if not _limiter.allow(_client_id(request)):
        raise DataUnavailable("Too many photo checks in a short time.", status=429, hint="Please wait a few minutes and try again.")
    try:
        raw = base64.b64decode(req.image_base64, validate=True)
    except (binascii.Error, ValueError):
        raise DataUnavailable("The photo could not be read.", status=400, hint="Take the photo again.")
    if len(raw) > MAX_IMAGE_BYTES:
        raise DataUnavailable("The photo is too large.", status=413, hint="The app shrinks photos automatically. Please retake it.")
    if not raw.startswith(_MAGIC[req.mime_type]):
        raise DataUnavailable("The file is not a valid photo.", status=400)

    key = {"img": hashlib.sha256(raw).hexdigest(), "crop": (req.crop or "").lower(), "notes": req.notes or "", "ctx": req.context or ""}
    hit = cache.get("doctor", key, ttl_hours=24)
    if hit:
        return {"result": hit, "cached": True}
    result = await gemini_service.diagnose(req.image_base64, req.mime_type, req.crop, req.notes, req.context)
    cache.put("doctor", key, result)
    return {"result": result, "cached": False}
