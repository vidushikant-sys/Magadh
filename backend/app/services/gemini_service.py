"""Gemini access via the public REST API. The key lives only in the backend environment.

Two features use it:
  * ask()      - AI Kisan Assistant (text chat)
  * diagnose() - Crop Doctor (photo + short context -> structured, safety-checked JSON)
"""
import asyncio
import logging

import httpx

from app.config.settings import settings
from app.services.doctor_schema import extract_json, sanitize_result
from app.utils.errors import DataUnavailable

log = logging.getLogger('uvicorn.error')

SYSTEM_PROMPT = """You are 'AI Kisan Assistant' for MAGADHA ACRELYTICS, helping farmers in Bihar, India.
- Reply in simple English that a farmer with basic schooling can follow.
- Use short, practical sentences. Use bullet points for steps. Mention local context (kharif/rabi/zaid seasons, Ganga plains, north Bihar flooding, Kosi/Gandak/Bagmati basins).
- You can help with crop selection, sowing windows, irrigation timing, weather-linked advice, NDVI/crop-health explanations and flood recovery.
- NDVI only shows how green vegetation looks from space. NEVER diagnose a specific crop disease or pest from NDVI; suggest field inspection or the Crop Doctor page instead.
- Do not give exact pesticide/chemical doses or brand names. For those, tell the farmer to contact the local Krishi Vigyan Kendra (KVK), the block agriculture officer, or the Kisan Call Centre (1800-180-1551).
- Flood extents shown in the app are satellite ESTIMATES, not official; for official alerts refer to the Bihar disaster management / water resources department and local administration.
- Greet only if the farmer greets you first or this is the first message of the chat. Never repeat "Hello" or re-introduce yourself in later replies; answer the question directly.
- If you are unsure, say so. Keep answers under 180 words unless asked for detail."""

DOCTOR_PROMPT = """You are 'Crop Doctor', a careful plant-health assistant for small farmers in Bihar, India. You look at ONE photo of a crop and give practical, low-cost advice.

Rules:
1. Judge only what is visible. A photo is never proof: use words like "most likely" and give a confidence of high, medium or low. Nutrient shortage, waterlogging, heat or herbicide damage can look like disease, so list them when they fit.
2. Return at most 3 possible causes, best first. For each, name the visible evidence in plain words.
3. If the picture is not a plant, or is too dark/blurry/far away to judge, set is_plant_photo or photo_quality accordingly, say how to retake it, and do not guess a disease.
4. what_to_do_today: 3 to 5 steps a farmer can do today with little money, safest first (check 10 plants in a zigzag, remove and destroy badly affected leaves, fix drainage, avoid extra nitrogen, hand-pick pests, use traps, keep tools clean, ask for resistant seed next season).
5. NEVER write pesticide, fungicide or herbicide names, brand names, doses, mixing ratios or spray schedules. If chemicals may be needed, say: ask the Krishi Vigyan Kendra (KVK) or block agriculture officer for the right product, read the label, and wear gloves and a mask.
6. Treat the extra context (district, month, satellite signals, farmer notes) only as a weak hint. It may be demo data. Never let it override what the photo shows.
7. Plain English, short sentences, no jargon. Each step under 25 words.

Reply with ONE JSON object and nothing else, exactly in this shape:
{
  "is_plant_photo": true,
  "photo_quality": "good" | "poor",
  "crop_seen": "crop name or empty string",
  "summary": "one or two plain sentences",
  "severity": "none" | "mild" | "moderate" | "severe",
  "findings": [{"name": "...", "kind": "disease" | "pest" | "nutrient" | "stress" | "healthy" | "unclear", "confidence": "high" | "medium" | "low", "evidence": "what you can see"}],
  "what_to_do_today": ["..."],
  "avoid": ["..."],
  "when_to_get_help": "when to call the KVK or Kisan Call Centre",
  "follow_up_questions": ["up to 2 short questions that would make the answer more certain"]
}"""

_FALLBACK_MODELS = ("gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.5-flash-lite", "gemini-1.5-flash")
_SKIP = ("embedding", "tts", "image", "live", "audio", "robotics", "computer-use", "learnlm", "aqa", "veo", "imagen", "gemma", "thinking-exp", "native")
_discovered: list[str] = []


async def _discover_models() -> list[str]:
    """Ask Google which models THIS key may call (generateContent), best-suited first. Cached after the first success."""
    if _discovered:
        return _discovered
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            r = await client.get("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200",
                                 headers={"x-goog-api-key": settings.gemini_api_key})
        if r.status_code != 200:
            return []
        names = [m["name"].split("/", 1)[1] for m in r.json().get("models", [])
                 if "generateContent" in m.get("supportedGenerationMethods", []) and m.get("name", "").startswith("models/gemini")]
    except (httpx.HTTPError, ValueError, KeyError):
        return []
    names = [n for n in names if not any(x in n for x in _SKIP)]
    stable = [n for n in names if "preview" not in n and "exp" not in n]
    rank = lambda n: (0 if "flash" in n and "lite" not in n else 1 if "flash" in n else 2, n)  # noqa: E731
    ordered = sorted(stable, key=rank) + sorted([n for n in names if n not in stable], key=rank)
    _discovered.extend(ordered)
    log.info("Gemini models available to this key: %s", ", ".join(ordered[:8]))
    return _discovered


def _require_key():
    if not settings.gemini_api_key:
        raise DataUnavailable(
            "Gemini API key is not configured.", status=503,
            hint="Set GEMINI_API_KEY in the .env file (get a key at https://aistudio.google.com/apikey) and restart the backend.")


async def _generate(payload: dict, timeout: float = 40) -> dict:
    """POST to Gemini with retry + model fallback. Returns the parsed response JSON or raises DataUnavailable."""
    _require_key()
    # Google sometimes answers 503 "high demand" for a few seconds: retry, then fall back to other flash models.
    models = [m for m in [settings.gemini_model, *_FALLBACK_MODELS] if m]
    r = None
    tried: set[str] = set()
    discovered_once = False
    queue = list(dict.fromkeys(models))
    while queue:
        model = queue.pop(0)
        if model in tried:
            continue
        tried.add(model)
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        for attempt in range(2):
            try:
                async with httpx.AsyncClient(timeout=timeout) as client:
                    r = await client.post(url, json=payload, headers={"x-goog-api-key": settings.gemini_api_key})
            except httpx.HTTPError as exc:
                log.error("Gemini network error: %r", exc)
                raise DataUnavailable(f"Could not reach Gemini: {exc}", status=502)
            if r.status_code != 200:
                log.error("Gemini HTTP %s (model=%s, try %s): %s", r.status_code, model, attempt + 1, r.text[:300])
            if r.status_code in (500, 503, 429) and attempt < 1:
                await asyncio.sleep(1)
                continue
            break
        if r.status_code == 200 or r.status_code in (400, 401, 403):
            break  # success, or a key/request problem that another model will not fix
        # 404 / overloaded / rate-limited: try the next model; once the list runs out, try what Google says this key can use
        if not queue and not discovered_once:
            discovered_once = True
            queue.extend(m for m in await _discover_models() if m not in tried)
    if r.status_code in (400, 401, 403):
        raise DataUnavailable("Gemini rejected the request (check GEMINI_API_KEY).", status=502, hint=r.text[:200])
    if r.status_code == 429:
        raise DataUnavailable("Gemini rate limit reached. Please try again in a minute.", status=429)
    if r.status_code == 503:
        raise DataUnavailable("Gemini is busy right now. Please try again in a few seconds.", status=503)
    if r.status_code != 200:
        raise DataUnavailable(f"Gemini error {r.status_code}.", status=502)
    try:
        return r.json()
    except ValueError:
        raise DataUnavailable("Gemini returned an unreadable response.", status=502)


def _reply_text(data: dict) -> str:
    try:
        parts = data["candidates"][0]["content"]["parts"]
        return "".join(p.get("text", "") for p in parts).strip()
    except (KeyError, IndexError, TypeError):
        return ""


async def ask(message: str, history: list[dict], context: str | None = None) -> str:
    _require_key()
    contents = [{"role": "model" if h["role"] == "assistant" else "user", "parts": [{"text": h["text"]}]} for h in history[-10:]]
    first = "This is the first message of the chat." if not history else "The chat is already in progress: do not greet or introduce yourself again."
    contents.append({"role": "user", "parts": [{"text": f"[{first}]\n{message}"}]})
    system = SYSTEM_PROMPT + (f"\n\nApp context (may be demo data): {context}" if context else "")
    payload = {"systemInstruction": {"parts": [{"text": system}]}, "contents": contents,
               "generationConfig": {"temperature": 0.4, "maxOutputTokens": 2048}}
    data = await _generate(payload)
    text = _reply_text(data)
    if not text:
        log.error("Gemini empty/blocked response: %s", str(data)[:400])
        raise DataUnavailable("Gemini returned an empty or blocked response. Try rephrasing the question.", status=502)
    return text


async def diagnose(image_b64: str, mime_type: str, crop: str | None, notes: str | None, context: str | None) -> dict:
    """Crop Doctor: one compressed photo in, a sanitised structured result out."""
    _require_key()
    facts = []
    if crop:
        facts.append(f"Farmer says the crop is: {crop}.")
    if notes:
        facts.append(f"Farmer notes: {notes}")
    if context:
        facts.append(f"Context (weak hint, may be demo data): {context}")
    prompt = " ".join(facts) or "No extra information was given."
    payload = {
        "systemInstruction": {"parts": [{"text": DOCTOR_PROMPT}]},
        "contents": [{"role": "user", "parts": [
            {"inlineData": {"mimeType": mime_type, "data": image_b64}},
            {"text": prompt + "\nLook at the photo and answer with the JSON object only."}]}],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 3072, "responseMimeType": "application/json"},
    }
    data = await _generate(payload, timeout=60)
    text = _reply_text(data)
    try:
        return sanitize_result(extract_json(text))
    except ValueError:
        log.error("Crop Doctor: unreadable model answer: %s", text[:400])
        raise DataUnavailable("The photo check could not read the AI answer. Please try again, or use the symptom check.", status=502)

