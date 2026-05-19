from pydantic_settings import BaseSettings
from pydantic_core import PydanticUndefinedType
from typing import Optional, List
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # Database
    DATABASE_URL: str
    POSTGRES_PASSWORD: Optional[str] = None
    
    # Redis
    REDIS_URL: Optional[str] = None
    REDIS_PASSWORD: Optional[str] = None

    @property
    def sync_database_url(self) -> str:
        """Get synchronous database URL for migrations"""
        return self.DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://").split("?")[0]

    def __init__(self, **values):
        super().__init__(**values)
        # Clean DATABASE_URL
        if self.DATABASE_URL:
            self.DATABASE_URL = self.DATABASE_URL.strip().strip("'").strip('"')
            
            # Fix driver prefix
            if self.DATABASE_URL.startswith("postgresql://"):
                self.DATABASE_URL = self.DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)
            elif self.DATABASE_URL.startswith("postgres://"):
                self.DATABASE_URL = self.DATABASE_URL.replace("postgres://", "postgresql+asyncpg://", 1)
            
            # Handle special characters in password by ensuring it's URL encoded
            if "@" in self.DATABASE_URL and "://" in self.DATABASE_URL:
                from urllib.parse import quote, urlparse, urlunparse
                try:
                    parsed = urlparse(self.DATABASE_URL)
                    if parsed.password:
                        password = parsed.password
                        if any(c in password for c in ":/@#[]?&=") and "%" not in password:
                            encoded_password = quote(password, safe="")
                            user_part = f"{parsed.username}:{encoded_password}" if parsed.username else encoded_password
                            netloc = f"{user_part}@{parsed.hostname}"
                            if parsed.port:
                                netloc += f":{parsed.port}"
                            self.DATABASE_URL = urlunparse(parsed._replace(netloc=netloc))
                except Exception:
                    pass

            # Ensure SSL for Supabase if not present
            if "supabase.co" in self.DATABASE_URL and "ssl=" not in self.DATABASE_URL:
                separator = "&" if "?" in self.DATABASE_URL else "?"
                self.DATABASE_URL += f"{separator}ssl=require"
    
    # JWT
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    SESSION_SECRET_KEY: Optional[str] = None
    CSRF_SECRET_KEY: Optional[str] = None
    
    # Application
    DEBUG: bool = False
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"
    CORS_ALLOW_ALL: bool = False
    API_V1_STR: str = "/api"
    PROJECT_NAME: str = "E-Commerce API"
    ENABLE_DOCS: bool = True
    
    # Email
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    EMAIL_FROM: Optional[str] = None
    EMAIL_FROM_NAME: Optional[str] = "E-Commerce Platform"
    ENABLE_EMAIL: bool = False
    
    # File Storage (AWS S3)
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None
    AWS_S3_BUCKET: Optional[str] = None
    AWS_REGION: str = "us-east-1"
    AWS_S3_ENDPOINT_URL: Optional[str] = None
    ENABLE_S3_STORAGE: bool = False
    
    # Payment (Stripe)
    STRIPE_SECRET_KEY: Optional[str] = None
    STRIPE_PUBLISHABLE_KEY: Optional[str] = None
    STRIPE_WEBHOOK_SECRET: Optional[str] = None
    ENABLE_STRIPE: bool = False
    
    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 100
    RATE_LIMIT_BURST: int = 20
    
    # Logging
    LOG_LEVEL: str = "INFO"
    LOG_FILE: Optional[str] = None
    LOG_JSON: bool = False
    
    # Celery
    CELERY_BROKER_URL: Optional[str] = None
    CELERY_RESULT_BACKEND: Optional[str] = None
    
    # Security
    FORCE_HTTPS: bool = False
    
    # Monitoring
    SENTRY_DSN: Optional[str] = None
    GA_TRACKING_ID: Optional[str] = None
    
    # Feature Flags
    ENABLE_REGISTRATION: bool = True
    ENABLE_SOCIAL_AUTH: bool = False
    ENABLE_REVIEWS: bool = True
    ENABLE_WISHLIST: bool = True
    ENABLE_NOTIFICATIONS: bool = True
    
    # Business Settings
    DEFAULT_CURRENCY: str = "USD"
    DEFAULT_TAX_RATE: float = 0.0
    DEFAULT_SHIPPING_COST: float = 0.0
    MINIMUM_ORDER_AMOUNT: float = 0.0
    
    # Development
    DB_ECHO: bool = False
    
    class Config:
        env_file = ".env"
        case_sensitive = True
    
    @property
    def cors_origins_list(self) -> List[str]:
        """Convert CORS_ORIGINS string to list"""
        if self.CORS_ALLOW_ALL:
            return ["*"]
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    @property
    def celery_broker(self) -> str:
        """Get Celery broker URL"""
        return self.CELERY_BROKER_URL or self.REDIS_URL or "redis://localhost:6379/0"
    
    @property
    def celery_backend(self) -> str:
        """Get Celery result backend URL"""
        return self.CELERY_RESULT_BACKEND or self.REDIS_URL or "redis://localhost:6379/0"
    
    @property
    def is_production(self) -> bool:
        """Check if running in production mode"""
        return not self.DEBUG


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance"""
    return Settings()


settings = get_settings()
