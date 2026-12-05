"""Tiny in-memory sliding-window rate limiter (per client key). Protects the shared Gemini key on a public deployment."""
import time
from collections import defaultdict, deque


class RateLimiter:
    def __init__(self, max_calls: int, window_s: float):
        self.max_calls, self.window_s = max_calls, window_s
        self._hits: dict[str, deque] = defaultdict(deque)

    def allow(self, key: str, now: float | None = None) -> bool:
        now = time.monotonic() if now is None else now
        q = self._hits[key]
        while q and now - q[0] > self.window_s:
            q.popleft()
        if len(q) >= self.max_calls:
            return False
        q.append(now)
        if len(self._hits) > 5000:  # keep memory bounded on a long-running server
            for k in [k for k, v in self._hits.items() if not v or now - v[-1] > self.window_s]:
                self._hits.pop(k, None)
        return True
