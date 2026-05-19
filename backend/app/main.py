from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.core.logging import setup_logging, get_logger
from app.db.database import init_db, check_db_connection
from app.db.redis import init_redis, close_redis
from app.api.routes import auth, categories, products, seller, orders, admin
from app.websockets import handlers as ws_handlers
from app.api.middleware import LoggingMiddleware, SecurityHeadersMiddleware
from app.api.middleware.error_handler import setup_exception_handlers
from app.api.middleware.rate_limit import RateLimitMiddleware

# Setup logging
setup_logging()
logger = get_logger(__name__)

# Lifespan context manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Handle startup and shutdown events
    """
    # Startup
    logger.info(f"Starting {settings.PROJECT_NAME}...")
    logger.info(f"Environment: {'Production' if settings.is_production else 'Development'}")
    
    logger.info("Initializing database...")
    try:
        await init_db()
        db_connected = await check_db_connection()
        if db_connected:
            logger.info("Database initialized and connected successfully")
        else:
            logger.error("Database connection check failed")
    except Exception as e:
        logger.error(f"Failed to initialize database: {str(e)}", exc_info=True)
        raise
    
    logger.info("Initializing Redis...")
    await init_redis()
    logger.info("Redis initialization complete")
    
    logger.info(f"{settings.PROJECT_NAME} startup complete")
    
    yield
    
    # Shutdown
    logger.info(f"Shutting down {settings.PROJECT_NAME}...")
    await close_redis()
    logger.info("Application shutdown complete")


# Create FastAPI app
app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json" if settings.ENABLE_DOCS else None,
    docs_url=f"{settings.API_V1_STR}/docs" if settings.ENABLE_DOCS else None,
    redoc_url=f"{settings.API_V1_STR}/redoc" if settings.ENABLE_DOCS else None,
    lifespan=lifespan,
    debug=settings.DEBUG,
)

# Store debug state for error handling
app.state.debug = settings.DEBUG
app.state.settings = settings

# Setup exception handlers
setup_exception_handlers(app)

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add custom middleware (order matters - last added is executed first)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(LoggingMiddleware)

# Add rate limiting if Redis is configured
if settings.REDIS_URL:
    app.add_middleware(RateLimitMiddleware)
    logger.info(f"Rate limiting enabled: {settings.RATE_LIMIT_PER_MINUTE} requests/minute")

# Include routes
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(categories.router, prefix=settings.API_V1_STR)
app.include_router(products.router, prefix=settings.API_V1_STR)
app.include_router(seller.router, prefix=settings.API_V1_STR)
app.include_router(orders.router, prefix=settings.API_V1_STR)
app.include_router(admin.router, prefix=settings.API_V1_STR)

# Include WebSocket routes
app.include_router(ws_handlers.router)


@app.get("/health")
async def health_check():
    """Health check endpoint with database and Redis status"""
    from app.db.redis import get_redis_client
    from app.db.database import check_db_connection
    
    health_status = {
        "status": "ok",
        "service": settings.PROJECT_NAME,
        "environment": "production" if settings.is_production else "development",
        "database": "unknown",
        "redis": "unknown",
        "version": "1.0.0"
    }
    
    # Check database
    try:
        db_connected = await check_db_connection()
        health_status["database"] = "connected" if db_connected else "disconnected"
        if not db_connected:
            health_status["status"] = "degraded"
    except Exception as e:
        health_status["database"] = f"error: {str(e)}"
        health_status["status"] = "degraded"
    
    # Check Redis
    try:
        redis = await get_redis_client()
        if redis:
            await redis.ping()
            health_status["redis"] = "connected"
        else:
            health_status["redis"] = "not configured"
    except Exception as e:
        health_status["redis"] = f"error: {str(e)}"
        health_status["status"] = "degraded"
    
    return health_status


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": f"Welcome to {settings.PROJECT_NAME}",
        "docs": f"{settings.API_V1_STR}/docs"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )
