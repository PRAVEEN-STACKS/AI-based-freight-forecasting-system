"""
Simple in-memory TTL cache for expensive API computations.
Avoids recomputing the same result within the TTL window.
"""
from __future__ import annotations
import time
import hashlib
import json
from typing import Any, Optional

_STORE: dict[str, tuple[float, Any]] = {}   # {key: (expire_ts, value)}


def cache_key(*args) -> str:
    """Stable cache key from any JSON-serialisable args."""
    raw = json.dumps(args, sort_keys=True, default=str)
    return hashlib.md5(raw.encode()).hexdigest()


def get_cached(key: str) -> Optional[Any]:
    if key in _STORE:
        expire_ts, value = _STORE[key]
        if time.time() < expire_ts:
            return value
        del _STORE[key]
    return None


def set_cached(key: str, value: Any, ttl: int = 120) -> None:
    """Cache value for ttl seconds (default 2 minutes)."""
    _STORE[key] = (time.time() + ttl, value)


def cached(ttl: int = 120):
    """
    Decorator for caching endpoint functions.
    Usage:
        @cached(ttl=300)
        def my_endpoint(param1, param2):
            ...
    """
    def decorator(fn):
        def wrapper(*args, **kwargs):
            key = cache_key(fn.__name__, args, sorted(kwargs.items()))
            hit = get_cached(key)
            if hit is not None:
                return hit
            result = fn(*args, **kwargs)
            set_cached(key, result, ttl)
            return result
        wrapper.__name__ = fn.__name__
        return wrapper
    return decorator


def invalidate_all():
    """Clear entire cache (call after data updates)."""
    _STORE.clear()


def stats() -> dict:
    now = time.time()
    live  = sum(1 for ts, _ in _STORE.values() if now < ts)
    stale = len(_STORE) - live
    return {"live_entries": live, "stale_entries": stale, "total": len(_STORE)}
