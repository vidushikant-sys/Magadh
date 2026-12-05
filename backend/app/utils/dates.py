from datetime import date, timedelta


def parse_range(start: str | None, end: str | None, default_days: int = 180) -> tuple[str, str]:
    """Return ISO (start, end). Validates ordering and refuses future end dates."""
    today = date.today()
    e = date.fromisoformat(end) if end else today
    s = date.fromisoformat(start) if start else e - timedelta(days=default_days)
    if e > today:
        e = today
    if s >= e:
        raise ValueError("start must be earlier than end")
    return s.isoformat(), e.isoformat()


def month_windows(start: str, end: str) -> list[tuple[str, str]]:
    """Calendar-month windows [from, to) covering [start, end] (max 24 most recent)."""
    s, e = date.fromisoformat(start), date.fromisoformat(end)
    out, cur = [], date(s.year, s.month, 1)
    while cur <= e:
        nxt = date(cur.year + (cur.month == 12), cur.month % 12 + 1, 1)
        out.append((max(cur, s).isoformat(), min(nxt, e + timedelta(days=1)).isoformat()))
        cur = nxt
    return out[-24:]
