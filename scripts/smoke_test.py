#!/usr/bin/env python3
"""Hit every API endpoint of a RUNNING backend and report status. Usage: python scripts/smoke_test.py [http://127.0.0.1:8000] [demo|live]"""
import json
import sys
import urllib.error
import urllib.request

base = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000").rstrip("/")
mode = sys.argv[2] if len(sys.argv) > 2 else "demo"
paths = ["/api/health", "/api/districts", "/api/boundaries", f"/api/ndvi?mode={mode}", f"/api/rainfall?mode={mode}",
         f"/api/temperature?mode={mode}", f"/api/flood?mode={mode}", f"/api/flood/history?mode={mode}",
         f"/api/reports/csv?module=ndvi&mode={mode}"]
bad = 0
for p in paths:
    try:
        with urllib.request.urlopen(base + p, timeout=300) as r:
            body = r.read()
            print(f"OK   {r.status} {p} ({len(body)} bytes)")
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read()).get("error")
        except Exception:
            msg = ""
        print(f"FAIL {e.code} {p}  {msg}")
        bad += 1
    except Exception as e:
        print(f"FAIL --- {p}  {e}")
        bad += 1
print("\nAll endpoints OK" if not bad else f"\n{bad} endpoint(s) failed (a missing boundary file or Earth Engine setup is the usual cause - see README)")
sys.exit(1 if bad else 0)
