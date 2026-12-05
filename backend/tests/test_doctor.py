"""Crop Doctor logic tests (standard library only).  Run:  python backend/tests/test_doctor.py"""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.services.doctor_schema import extract_json, sanitize_result  # noqa: E402
from app.utils.ratelimit import RateLimiter  # noqa: E402


class SanitizeTests(unittest.TestCase):
    def test_removes_doses_and_chemical_strengths(self):
        r = sanitize_result({"findings": [{"name": "Blast", "kind": "disease", "confidence": "high", "evidence": "spots"}],
                             "what_to_do_today": ["Spray 2 ml per litre of water", "Mix 250 g in a drum", "Apply product 50% WP", "Drain extra water"]})
        self.assertEqual(r["actions"], ["Drain extra water"])

    def test_bad_enums_fall_back_safely(self):
        r = sanitize_result({"severity": "catastrophic", "photo_quality": "meh",
                             "findings": [{"name": "X", "kind": "alien", "confidence": "certain"}]})
        self.assertEqual((r["photo_quality"], r["findings"][0]["kind"], r["findings"][0]["confidence"]), ("good", "unclear", "low"))
        self.assertIn(r["severity"], ("mild", "moderate", "severe", "none"))

    def test_non_plant_photo_gets_retake_advice_and_no_findings(self):
        r = sanitize_result({"is_plant_photo": False, "findings": [{"name": "Rust", "kind": "disease", "confidence": "high"}]})
        self.assertEqual(r["findings"], [])
        self.assertEqual(r["severity"], "none")
        self.assertIn("Retake", r["summary"])

    def test_always_has_helpline(self):
        self.assertIn("1800-180-1551", sanitize_result({})["help"])
        self.assertIn("1800-180-1551", sanitize_result({"when_to_get_help": "Visit the KVK."})["help"])

    def test_caps_and_garbage_input(self):
        r = sanitize_result({"findings": ["str", None, 5] + [{"name": f"N{i}"} for i in range(10)], "what_to_do_today": ["a"] * 20 + [1, None]})
        self.assertLessEqual(len(r["findings"]), 3)
        self.assertLessEqual(len(r["actions"]), 5)

    def test_findings_without_actions_get_safe_defaults(self):
        r = sanitize_result({"findings": [{"name": "Aphids", "kind": "pest", "confidence": "medium"}]})
        self.assertTrue(r["actions"])


class ExtractJsonTests(unittest.TestCase):
    def test_plain_fenced_and_chatty(self):
        self.assertEqual(extract_json('{"a": 1}'), {"a": 1})
        self.assertEqual(extract_json('```json\n{"a": 2}\n```'), {"a": 2})
        self.assertEqual(extract_json('Here you go: {"a": 3} hope it helps'), {"a": 3})

    def test_rejects_non_objects(self):
        for bad in ("", "no json here", "[1, 2]", None):
            with self.assertRaises(ValueError):
                extract_json(bad)


class RateLimiterTests(unittest.TestCase):
    def test_blocks_then_recovers(self):
        rl = RateLimiter(max_calls=2, window_s=10)
        self.assertTrue(rl.allow("a", now=0))
        self.assertTrue(rl.allow("a", now=1))
        self.assertFalse(rl.allow("a", now=2))
        self.assertTrue(rl.allow("b", now=2))      # other clients are unaffected
        self.assertTrue(rl.allow("a", now=11.5))   # window slid past the first hit


if __name__ == "__main__":
    unittest.main(verbosity=2)
