from __future__ import annotations

import asyncio
import json
import logging
import os
import time
from typing import Any, Callable, TypeVar

try:
    import redis.asyncio as aioredis
    HAS_REDIS = True
except ImportError:
    HAS_REDIS = False

logger = logging.getLogger("lfts.cache")
T = TypeVar("T")


class HybridRedisCache:
    """
    High-performance hybrid Redis + in-memory cache for live flight streams.
    - If Redis is available, stores cached flight sets and geospatial indexes in Redis.
    - If Redis is unavailable or disconnected, transparently falls back to in-memory StaleTtlCache.
    - Implements Stale-While-Revalidate with per-key locks to shield upstream APIs from 429 errors.
    """

    def __init__(self) -> None:
        self._store: dict[str, tuple[float, Any]] = {}
        self._last_good: dict[str, Any] = {}
        self._locks: dict[str, asyncio.Lock] = {}
        self._redis_client: Any | None = None
        self._redis_checked: bool = False
        self._redis_available: bool = False
        self.redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0").strip()

    def _get_lock(self, key: str) -> asyncio.Lock:
        if key not in self._locks:
            self._locks[key] = asyncio.Lock()
        return self._locks[key]

    async def get_redis(self) -> Any | None:
        """Lazily initialize Redis connection with fast failure timeout."""
        if not HAS_REDIS:
            return None
        if self._redis_client is not None:
            return self._redis_client
        if self._redis_checked and not self._redis_available:
            return None

        try:
            client = aioredis.from_url(
                self.redis_url,
                socket_timeout=1.5,
                socket_connect_timeout=1.5,
                decode_responses=True,
            )
            await asyncio.wait_for(client.ping(), timeout=1.5)
            self._redis_client = client
            self._redis_available = True
            logger.info("Connected to Redis at %s", self.redis_url)
            return self._redis_client
        except Exception:
            self._redis_checked = True
            self._redis_available = False
            self._redis_client = None
            return None

    def is_redis_active(self) -> bool:
        return self._redis_available

    def get_memory(self, key: str) -> Any | None:
        row = self._store.get(key)
        if not row:
            return None
        expires, value = row
        if expires < time.time():
            return None
        return value

    def get_last_good(self, key: str) -> Any | None:
        return self._last_good.get(key)

    def set_memory(self, key: str, value: Any, ttl: float) -> Any:
        self._store[key] = (time.time() + ttl, value)
        self._last_good[key] = value
        return value

    async def get(self, key: str) -> Any | None:
        # Check in-memory store first
        mem_hit = self.get_memory(key)
        if mem_hit is not None:
            return mem_hit

        # Check Redis if available
        redis = await self.get_redis()
        if redis:
            try:
                raw = await redis.get(f"lfts:{key}")
                if raw:
                    data = json.loads(raw)
                    self.set_memory(key, data, 15.0)  # Mirror in memory
                    return data
            except Exception:
                pass
        return None

    async def set(self, key: str, value: Any, ttl: float) -> Any:
        # Save in memory
        self.set_memory(key, value, ttl)

        # Save in Redis if available
        redis = await self.get_redis()
        if redis:
            try:
                payload = json.dumps(value)
                await redis.setex(f"lfts:{key}", int(ttl), payload)

                # If this is the flight stream, index geospatial points into Redis GEO set
                if key == "all_flights" and isinstance(value, dict) and "flights" in value:
                    geo_pipeline = redis.pipeline()
                    geo_key = "lfts:geo:flights"
                    geo_members = []
                    for bucket in value["flights"].values():
                        if isinstance(bucket, list):
                            for f in bucket:
                                lng, lat, icao = f.get("lng"), f.get("lat"), f.get("icao24")
                                if lng is not None and lat is not None and icao:
                                    geo_members.extend([lng, lat, icao])
                    if geo_members:
                        geo_pipeline.delete(geo_key)
                        geo_pipeline.geoadd(geo_key, *geo_members)
                        geo_pipeline.expire(geo_key, int(ttl))
                        await geo_pipeline.execute()
            except Exception as e:
                logger.debug("Redis write failed: %s", e)

        return value

    async def get_or_set(
        self,
        key: str,
        ttl: float,
        factory: Callable[[], Any],
        fallback_ttl: float = 20.0,
    ) -> Any:
        # 1. Quick check
        hit = await self.get(key)
        if hit is not None:
            return hit

        # 2. Acquire per-key async lock
        lock = self._get_lock(key)
        async with lock:
            hit = await self.get(key)
            if hit is not None:
                return hit

            try:
                value = await factory()
                return await self.set(key, value, ttl)
            except Exception as exc:
                last_good = self.get_last_good(key)
                if last_good is not None:
                    self.set_memory(key, last_good, fallback_ttl)
                    if isinstance(last_good, dict):
                        last_good["is_cached"] = True
                        last_good["rate_limited"] = "429" in str(exc)
                        last_good["cached_notice"] = f"Using cached ADS-B data (cooldown: {exc})"
                    return last_good
                raise exc

    def invalidate(self, key: str) -> None:
        self._store.pop(key, None)
        if self._redis_client:
            asyncio.create_task(self._redis_client.delete(f"lfts:{key}"))


cache = HybridRedisCache()
