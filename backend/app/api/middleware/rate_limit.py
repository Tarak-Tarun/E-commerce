"""
Rate limiting middleware using Redis
"""
import logging
from typing import Callable
from fastapi import Request, Response, status
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.types import ASGIApp
from app.db.redis import get_redis_client
from app.core.cache import make_cache_key
from app.core.config import settings

logger = logging.getLogger(__name__)


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Rate limiting middleware using Redis
    """
    
    def __init__(self, app: ASGIApp):
        super().__init__(app)
        self.requests_per_minute = settings.RATE_LIMIT_PER_MINUTE
        self.burst_size = settings.RATE_LIMIT_BURST
        self.window_size = 60  # 1 minute in seconds
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """
        Check rate limit before processing request
        """
        # Skip rate limiting for health checks
        if request.url.path in ["/health", "/api/health"]:
            return await call_next(request)
        
        # Get Redis client
        redis = await get_redis_client()
        if not redis:
            # If Redis is not available, skip rate limiting
            return await call_next(request)
        
        # Get client identifier (IP address or user ID)
        client_ip = request.client.host if request.client else "unknown"
        identifier = f"ratelimit:{client_ip}:{request.url.path}"
        
        try:
            # Get current request count
            current_count = await redis.get(identifier)
            
            if current_count is None:
                # First request in window
                await redis.setex(identifier, self.window_size, 1)
                return await call_next(request)
            
            current_count = int(current_count)
            
            if current_count >= self.requests_per_minute:
                # Rate limit exceeded
                logger.warning(
                    f"Rate limit exceeded for {client_ip} on {request.url.path}",
                    extra={"client_ip": client_ip, "path": request.url.path}
                )
                
                return JSONResponse(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    content={
                        "success": False,
                        "message": "Rate limit exceeded. Please try again later.",
                        "error": f"Maximum {self.requests_per_minute} requests per minute allowed"
                    },
                    headers={
                        "X-RateLimit-Limit": str(self.requests_per_minute),
                        "X-RateLimit-Remaining": "0",
                        "X-RateLimit-Reset": str(self.window_size)
                    }
                )
            
            # Increment counter
            await redis.incr(identifier)
            
            # Add rate limit headers
            response = await call_next(request)
            response.headers["X-RateLimit-Limit"] = str(self.requests_per_minute)
            response.headers["X-RateLimit-Remaining"] = str(
                max(0, self.requests_per_minute - current_count - 1)
            )
            
            return response
            
        except Exception as e:
            logger.error(f"Rate limiting error: {str(e)}", exc_info=True)
            # On error, allow the request through
            return await call_next(request)


async def check_rate_limit(
    identifier: str,
    max_requests: int = 60,
    window_seconds: int = 60
) -> tuple[bool, int]:
    """
    Check if rate limit is exceeded for a specific identifier
    
    Args:
        identifier: Unique identifier (e.g., user_id, ip_address)
        max_requests: Maximum requests allowed in window
        window_seconds: Time window in seconds
        
    Returns:
        Tuple of (is_allowed, remaining_requests)
    """
    redis = await get_redis_client()
    if not redis:
        return True, max_requests
    
    try:
        key = make_cache_key("ratelimit", identifier)
        current = await redis.get(key)
        
        if current is None:
            await redis.setex(key, window_seconds, 1)
            return True, max_requests - 1
        
        current = int(current)
        
        if current >= max_requests:
            return False, 0
        
        await redis.incr(key)
        return True, max_requests - current - 1
        
    except Exception as e:
        logger.error(f"Rate limit check error: {str(e)}")
        return True, max_requests
