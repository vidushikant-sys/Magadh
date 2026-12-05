"""Explainable classification rules (identical for demo and live data)."""


def ndvi_class(v):
    if v is None:
        return "No data"
    if v < 0.3:
        return "Low greenness"
    if v < 0.5:
        return "Moderate greenness"
    if v < 0.7:
        return "Good greenness"
    return "Dense greenness"


def flood_class(pct):
    """pct = newly inundated area as % of district area."""
    if pct is None:
        return "No data"
    if pct < 1:
        return "Low"
    if pct < 3:
        return "Moderate"
    if pct < 8:
        return "High"
    return "Very high"


FLOOD_RULES = "Share of district area newly covered by water: <1% Low, 1-3% Moderate, 3-8% High, >=8% Very high."
RISK_RULES = "Agricultural stress score 0-100 = 45% flood share + 35% low greenness (NDVI below 0.7) + 20% heat (land surface temperature above 30 C). Missing inputs are skipped and weights re-normalised."


def composite_risk(ndvi, flood_pct, lst_c):
    parts, weights = [], []
    if flood_pct is not None:
        parts.append(min(flood_pct / 10, 1) * 100); weights.append(0.45)
    if ndvi is not None:
        parts.append(max(0, min((0.7 - ndvi) / 0.5, 1)) * 100); weights.append(0.35)
    if lst_c is not None:
        parts.append(max(0, min((lst_c - 30) / 12, 1)) * 100); weights.append(0.20)
    if not weights:
        return None
    return round(sum(p * w for p, w in zip(parts, weights)) / sum(weights), 1)


def risk_label(score):
    if score is None:
        return "No data"
    return "Low" if score < 25 else "Moderate" if score < 50 else "High" if score < 75 else "Very high"
