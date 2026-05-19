from datetime import datetime, timedelta, timezone
from typing import Optional
import logging
from passlib.context import CryptContext
from jose import JWTError, jwt
from app.core.config import settings

logger = logging.getLogger(__name__)

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    """
    Hash a password using bcrypt
    
    Args:
        password: Plain text password (must be string, max 72 bytes)
        
    Returns:
        Hashed password
        
    Raises:
        ValueError: If password is invalid or too long
    """
    if not password or not isinstance(password, str):
        raise ValueError("Password must be a non-empty string")
    
    try:
        # Let passlib handle the password directly as a string
        # passlib[bcrypt]==1.7.4 with bcrypt==4.0.1 handles encoding internally
        return pwd_context.hash(password)
    except Exception as e:
        logger.error(f"Password hashing error: {str(e)}", exc_info=True)
        raise ValueError(f"Failed to hash password: {str(e)}")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a password against its hash
    
    Args:
        plain_password: Plain text password
        hashed_password: Hashed password from database
        
    Returns:
        True if password matches, False otherwise
    """
    if not plain_password or not isinstance(plain_password, str):
        return False
    
    if not hashed_password or not isinstance(hashed_password, str):
        return False
    
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception as e:
        logger.error(f"Password verification error: {str(e)}")
        return False


def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None
) -> str:
    """
    Create JWT access token
    
    Args:
        data: Payload data to encode
        expires_delta: Optional expiration time delta
        
    Returns:
        Encoded JWT token
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    
    to_encode.update({"exp": expire})
    
    try:
        encoded_jwt = jwt.encode(
            to_encode,
            settings.SECRET_KEY,
            algorithm=settings.ALGORITHM
        )
        return encoded_jwt
    except Exception as e:
        logger.error(f"Token creation error: {str(e)}", exc_info=True)
        raise ValueError(f"Failed to create access token: {str(e)}")


def create_refresh_token(
    data: dict,
    expires_delta: Optional[timedelta] = None
) -> str:
    """
    Create JWT refresh token
    
    Args:
        data: Payload data to encode
        expires_delta: Optional expiration time delta
        
    Returns:
        Encoded JWT token
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
    
    to_encode.update({"exp": expire, "type": "refresh"})
    
    try:
        encoded_jwt = jwt.encode(
            to_encode,
            settings.SECRET_KEY,
            algorithm=settings.ALGORITHM
        )
        return encoded_jwt
    except Exception as e:
        logger.error(f"Refresh token creation error: {str(e)}", exc_info=True)
        raise ValueError(f"Failed to create refresh token: {str(e)}")


def verify_token(token: str) -> Optional[dict]:
    """
    Verify JWT token and extract payload
    
    Args:
        token: JWT token to verify
        
    Returns:
        Payload dict if valid, None if invalid
    """
    if not token or not isinstance(token, str):
        return None
    
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )
        return payload
    except JWTError as e:
        logger.debug(f"Token verification failed: {str(e)}")
        return None
    except Exception as e:
        logger.error(f"Unexpected token verification error: {str(e)}")
        return None
