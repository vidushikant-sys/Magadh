"""District name normalisation so boundary files (GADM, GAUL, Census) and data rows can be joined."""
import re

ALIASES = {
    "purbachamparan": "eastchamparan", "purbichamparan": "eastchamparan", "purvichamparan": "eastchamparan",
    "motihari": "eastchamparan",
    "pashchimchamparan": "westchamparan", "paschimchamparan": "westchamparan", "bettiah": "westchamparan",
    "kaimurbhabua": "kaimur", "bhabua": "kaimur",
    "purnea": "purnia", "monghyr": "munger", "shekhpura": "sheikhpura", "sheikhpurah": "sheikhpura",
    "shiohar": "sheohar", "chapra": "saran", "samstipur": "samastipur", "gayaji": "gaya",
    "jahanabad": "jehanabad", "kishangunj": "kishanganj",
}


def district_key(name: str) -> str:
    k = re.sub(r"[^a-z]", "", (name or "").lower())
    return ALIASES.get(k, k)
