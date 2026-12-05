"""Crop Doctor: parsing and safety-checking of the model's answer.

Pure standard-library code (no network, no framework) so it can be unit-tested anywhere.
The model is asked for JSON, but a model answer is never trusted: every field is coerced,
length-capped and checked against an allow-list, and lines that look like chemical doses are removed.
"""
from __future__ import annotations

import json
import re

SEVERITIES = ("none", "mild", "moderate", "severe")
KINDS = ("disease", "pest", "nutrient", "stress", "healthy", "unclear")
CONFIDENCE = ("high", "medium", "low")

# "2 ml per litre", "250 g/acre", "1.5 kg in", "500 ppm" ... : dose-like text is never shown to a farmer.
_DOSE_RE = re.compile(r"\b\d+(?:\.\d+)?\s*(?:ml|g|gm|gms|gram|grams|kg|l|ltr|litre|litres|liter|liters|ppm|cc)\b\s*(?:/|per|in|each)?", re.I)
_BRAND_HINT_RE = re.compile(r"\b(?:\d+\s?%\s?(?:ec|wp|sc|sl|wg|ew)|(?:ec|wp|sc|sl|wg)\s?\d+)\b", re.I)

KVK_HELP = "If it keeps spreading, call the Kisan Call Centre (1800-180-1551) or visit your Krishi Vigyan Kendra (KVK) or block agriculture office with the plant."


def _text(value, limit: int) -> str:
    if not isinstance(value, str):
        return ""
    return re.sub(r"\s+", " ", value).strip()[:limit]


def _safe_line(value, limit: int = 220) -> str:
    s = _text(value, limit)
    if not s or _DOSE_RE.search(s) or _BRAND_HINT_RE.search(s):
        return ""
    return s


def _lines(value, max_items: int, limit: int = 220) -> list[str]:
    if isinstance(value, str):
        value = [value]
    if not isinstance(value, list):
        return []
    out = []
    for item in value:
        s = _safe_line(item, limit)
        if s and s not in out:
            out.append(s)
        if len(out) >= max_items:
            break
    return out


def extract_json(text: str) -> dict:
    """Pull one JSON object out of a model reply (handles ```json fences and chatter around it)."""
    if not isinstance(text, str):
        raise ValueError("empty reply")
    cleaned = re.sub(r"```(?:json)?", "", text).strip()
    try:
        data = json.loads(cleaned)
    except ValueError:
        a, b = cleaned.find("{"), cleaned.rfind("}")
        if a < 0 or b <= a:
            raise ValueError("no JSON object in reply")
        data = json.loads(cleaned[a:b + 1])
    if not isinstance(data, dict):
        raise ValueError("reply is not a JSON object")
    return data


def _pick(value, allowed, default):
    v = str(value or "").strip().lower()
    return v if v in allowed else default


def sanitize_result(raw: dict) -> dict:
    """Turn a raw model dict into the exact shape the app displays."""
    is_plant = raw.get("is_plant_photo")
    is_plant = True if is_plant is None else bool(is_plant)
    quality = _pick(raw.get("photo_quality"), ("good", "poor"), "good")

    findings = []
    for f in (raw.get("findings") or [])[:3] if isinstance(raw.get("findings"), list) else []:
        if not isinstance(f, dict):
            continue
        name = _text(f.get("name"), 80)
        if not name:
            continue
        findings.append({
            "name": name,
            "kind": _pick(f.get("kind"), KINDS, "unclear"),
            "confidence": _pick(f.get("confidence"), CONFIDENCE, "low"),
            "evidence": _text(f.get("evidence"), 220),
        })

    severity = _pick(raw.get("severity"), SEVERITIES, "mild" if findings else "none")
    actions = _lines(raw.get("what_to_do_today"), 5)
    avoid = _lines(raw.get("avoid"), 3)
    follow_up = _lines(raw.get("follow_up_questions"), 2, 160)
    summary = _text(raw.get("summary"), 400)

    if not is_plant or quality == "poor":
        findings = findings if is_plant else []
        if not summary:
            summary = ("This does not look like a clear crop photo. Retake it in daylight, close to one affected leaf or plant, and hold the phone steady."
                       if not is_plant else "The photo is too dark or blurry to judge. Retake it in daylight, close to the affected part.")
    if not summary:
        summary = "No clear problem could be confirmed from this photo." if not findings else f"Most likely: {findings[0]['name']}."
    if findings and not actions:
        actions = ["Walk through the field and check 10 plants in a zigzag line to see how widespread this is.",
                   "Remove and bury or burn badly affected leaves or plants, away from the field."]

    help_text = _safe_line(raw.get("when_to_get_help"), 260) or KVK_HELP
    if "1800-180-1551" not in help_text:
        help_text = f"{help_text} Kisan Call Centre: 1800-180-1551."

    return {
        "is_plant_photo": is_plant,
        "photo_quality": quality,
        "crop_seen": _text(raw.get("crop_seen"), 40),
        "summary": summary,
        "severity": severity if findings else "none",
        "findings": findings,
        "actions": actions,
        "avoid": avoid,
        "help": help_text,
        "follow_up": follow_up,
    }
