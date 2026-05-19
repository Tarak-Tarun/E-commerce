"""
Redis connection and client management
"""
import logging
from typing import Optional
from redis import asyncio as aioredis
from app.core.config import settings

logger = logging.getLogger(__name__)

# Global Redis client
redis_client: Optional[aioredis.Redis] = None


async def get_redis_client() -> Optional[aioredis.Redis]:
    """
    Get Redis client instance
    
    Returns:
        Redis client or None if not configured
    """
    global redis_client
    return redis_client


async def init_redis():
    """
    Initialize Redis connection
    """
    global redis_client
    
    if not settings.REDIS_URL:
        logger.warning("Redis URL not configured. Caching will be disabled.")
        return
    
    try:
        redis_client = await aioredis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True,
            max_connections=10
        )
        
        # Test connection
        await redis_client.ping()
        logger.info("Redis connection established successfully")
        
    except Exception as e:
        logger.error(f"Failed to connect to Redis: {str(e)}")
        redis_client = None


async def close_redis():
    """
    Close Redis connection
    """
    global redis_client
    
    if redis_client:
        try:
            await redis_client.close()
            logger.info("Redis connection closed")
        except Exception as e:
            logger.error(f"Error closing Redis connection: {str(e)}")
        finally:
            redis_client = None
