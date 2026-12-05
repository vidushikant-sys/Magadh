"""Run from backend/:  python -m pytest tests -q   (needs pytest; logic tests need no Earth Engine or network)."""
from app.services import demo_data, modules
from app.utils.names import district_key
from app.utils.risk import composite_risk, flood_class, ndvi_class, risk_label


def test_demo_modules_shape_and_labels():
    for name in ("ndvi", "rainfall", "temperature", "flood"):
        d = modules.get_module(name, "demo", "2026-05-01", "2026-09-30")
        assert d["mode"] == "demo"
        assert "DEMO" in d["meta"]["dataset"]
        assert len(d["districts"]) == 38
        assert all(r["key"] for r in d["districts"])


def test_demo_is_deterministic():
    a = modules.get_module("ndvi", "demo", "2026-05-01", "2026-09-30")["districts"][:3]
    b = modules.get_module("ndvi", "demo", "2026-05-01", "2026-09-30")["districts"][:3]
    assert a == b


def test_name_aliases_join_across_sources():
    assert district_key("Purba Champaran") == district_key("East Champaran")
    assert district_key("Kaimur (Bhabua)") == district_key("Kaimur")
    assert district_key("Purnea") == district_key("Purnia")


def test_classification_rules():
    assert ndvi_class(0.2) == "Low greenness" and ndvi_class(0.75) == "Dense greenness" and ndvi_class(None) == "No data"
    assert flood_class(0.5) == "Low" and flood_class(2) == "Moderate" and flood_class(5) == "High" and flood_class(9) == "Very high"
    assert composite_risk(None, None, None) is None
    assert risk_label(composite_risk(0.2, 10, 42)) == "Very high"


def test_live_mode_without_ee_fails_loudly():
    import pytest
    from app.utils.errors import DataUnavailable
    from app.services.ee_client import init_ee
    if init_ee()["ready"]:
        pytest.skip("Earth Engine is configured here")
    with pytest.raises(DataUnavailable):
        modules.get_module("ndvi", "live", None, None)
