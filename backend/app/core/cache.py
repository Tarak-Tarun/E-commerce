"""
Redis cache utilities
"""
import json
import logging
from typing import Any, Optional
from datetime import timedelta

logger = logging.getLogger(__name__)


class CacheManager:
    """
    Cache manager for Redis operations
    """
    
    def __init__(self, redis_client=None):
        """
        Initialize cache manager
        
        Args:
            redis_client: Redis client instance
        """
        self.redis = redis_client
        self._enabled = redis_client is not None
    
    async def get(self, key: str) -> Optional[Any]:
        """
        Get value from cache
        
        Args:
            key: Cache key
            
        Returns:
            Cached value or None
        """
        if not self._enabled:
            return None
        
        try:
            value = await self.redis.get(key)
            if value:
                return json.loads(value)
            return None
        except Exception as e:
            logger.error(f"Cache get error for key {key}: {str(e)}")
            return None
    
    async def set(
        self,
        key: str,
        value: Any,
        expire: Optional[int] = None
    ) -> bool:
        """
        Set value in cache
        
        Args:
            key: Cache key
            value: Value to cache
            expire: Expiration time in seconds
            
        Returns:
            True if successful, False otherwise
        """
        if not self._enabled:
            return False
        
        try:
            serialized = json.dumps(value)
            if expire:
                await self.redis.setex(key, expire, serialized)
            else:
                await self.redis.set(key, serialized)
            return True
        except Exception as e:
            logger.error(f"Cache set error for key {key}: {str(e)}")
            return False
    
    async def delete(self, key: str) -> bool:
        """
        Delete value from cache
        
        Args:
            key: Cache key
            
        Returns:
            True if successful, False otherwise
        """
        if not self._enabled:
            return False
        
        try:
            await self.redis.delete(key)
            return True
        except Exception as e:
            logger.error(f"Cache delete error for key {key}: {str(e)}")
            return False
    
    async def delete_pattern(self, pattern: str) -> bool:
        """
        Delete all keys matching pattern
        
        Args:
            pattern: Key pattern (e.g., "products:*")
            
        Returns:
            True if successful, False otherwise
        """
        if not self._enabled:
            return False
        
        try:
            keys = await self.redis.keys(pattern)
            if keys:
                await self.redis.delete(*keys)
            return True
        except Exception as e:
            logger.error(f"Cache delete pattern error for {pattern}: {str(e)}")
            return False
    
    async def exists(self, key: str) -> bool:
        """
        Check if key exists in cache
        
        Args:
            key: Cache key
            
        Returns:
            True if exists, False otherwise
        """
        if not self._enabled:
            return False
        
        try:
            return await self.redis.exists(key) > 0
        except Exception as e:
            logger.error(f"Cache exists error for key {key}: {str(e)}")
            return False
    
    async def increment(self, key: str, amount: int = 1) -> Optional[int]:
        """
        Increment a counter
        
        Args:
            key: Cache key
            amount: Amount to increment
            
        Returns:
            New value or None
        """
        if not self._enabled:
            return None
        
        try:
            return await self.redis.incrby(key, amount)
        except Exception as e:
            logger.error(f"Cache increment error for key {key}: {str(e)}")
            return None
    
    async def expire(self, key: str, seconds: int) -> bool:
        """
        Set expiration on a key
        
        Args:
            key: Cache key
            seconds: Expiration time in seconds
            
        Returns:
            True if successful, False otherwise
        """
        if not self._enabled:
            return False
        
        try:
            await self.redis.expire(key, seconds)
            return True
        except Exception as e:
            logger.error(f"Cache expire error for key {key}: {str(e)}")
            return False


# Cache key generators
def make_cache_key(*parts: str) -> str:
    """
    Generate a cache key from parts
    
    Args:
        *parts: Key parts
        
    Returns:
        Cache key string
    """
    return ":".join(str(part) for part in parts)


# Common cache keys
CACHE_KEYS = {
    "products_list": lambda page, size: make_cache_key("products", "list", page, size),
    "product_detail": lambda product_id: make_cache_key("products", product_id),
    "categories_list": lambda: make_cache_key("categories", "list"),
    "category_detail": lambda category_id: make_cache_key("categories", category_id),
    "user_session": lambda user_id: make_cache_key("session", user_id),
    "token_blacklist": lambda token: make_cache_key("blacklist", token),
    "rate_limit": lambda identifier: make_cache_key("ratelimit", identifier),
}

# Cache expiration times (in seconds)
CACHE_EXPIRATION = {
    "products_list": 300,  # 5 minutes
    "product_detail": 600,  # 10 minutes
    "categories_list": 3600,  # 1 hour
    "category_detail": 3600,  # 1 hour
    "user_session": 1800,  # 30 minutes
    "token_blacklist": 86400,  # 24 hours
    "rate_limit": 60,  # 1 minute
}
