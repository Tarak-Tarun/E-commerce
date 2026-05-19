import uuid
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.exc import IntegrityError
from typing import Optional

from app.models.user import User, UserRole
from app.schemas.auth import UserCreate, TokenResponse, UserResponse
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token

logger = logging.getLogger(__name__)


class AuthService:
    """Authentication service"""
    
    @staticmethod
    async def register_user(
        db: AsyncSession,
        user_data: UserCreate
    ) -> User:
        """
        Register a new user
        
        Args:
            db: Database session
            user_data: User registration data
            
        Returns:
            Created user object
            
        Raises:
            ValueError: If email already exists or validation fails
        """
        try:
            # Check if user already exists
            result = await db.execute(
                select(User).where(User.email == user_data.email)
            )
            existing_user = result.scalar_one_or_none()
            
            if existing_user:
                raise ValueError(f"User with email {user_data.email} already exists")
            
            # Normalize role
            role_value = user_data.role.lower() if user_data.role else "user"
            
            # Validate role
            try:
                user_role = UserRole(role_value)
            except ValueError:
                logger.warning(f"Invalid role '{role_value}', defaulting to 'user'")
                user_role = UserRole.USER
            
            # Extract password as plain string
            plain_password = str(user_data.password).strip()
            
            # Ensure password is not empty after stripping
            if not plain_password:
                raise ValueError("Password cannot be empty")
            
            # Log password length for debugging (not the actual password!)
            logger.debug(f"Password length: {len(plain_password)} characters, {len(plain_password.encode('utf-8'))} bytes")
            
            # Hash the password
            try:
                hashed_pwd = hash_password(plain_password)
            except Exception as e:
                logger.error(f"Password hashing failed: {str(e)}", exc_info=True)
                raise ValueError(f"Password hashing failed: {str(e)}")
            
            # Create user object
            user = User(
                id=uuid.uuid4(),
                name=user_data.name.strip(),
                email=user_data.email.lower().strip(),
                hashed_password=hashed_pwd,
                role=user_role,
                is_active=True,
                is_verified=False
            )
            
            # Add to database
            db.add(user)
            await db.commit()
            await db.refresh(user)
            
            logger.info(f"User registered successfully: {user.email}")
            return user
            
        except ValueError:
            # Re-raise ValueError as-is
            await db.rollback()
            raise
        except IntegrityError as e:
            await db.rollback()
            logger.error(f"Registration IntegrityError: {str(e)}")
            raise ValueError("Email already exists or database constraint violation")
        except Exception as e:
            await db.rollback()
            logger.error(f"Unexpected error during registration: {str(e)}", exc_info=True)
            raise ValueError(f"Registration failed: {str(e)}")
    
    @staticmethod
    async def login_user(
        db: AsyncSession,
        email: str,
        password: str
    ) -> Optional[User]:
        """
        Authenticate user with email and password
        
        Args:
            db: Database session
            email: User email
            password: User password
            
        Returns:
            User object if authenticated, None otherwise
        """
        try:
            # Normalize email
            email = email.lower().strip()
            
            # Get user by email
            result = await db.execute(
                select(User).where(User.email == email)
            )
            user = result.scalar_one_or_none()
            
            if not user:
                logger.warning(f"Login attempt for non-existent user: {email}")
                return None
            
            # Extract password as plain string
            plain_password = str(password).strip()
            
            # Verify password
            if not verify_password(plain_password, user.hashed_password):
                logger.warning(f"Invalid password for user: {email}")
                return None
            
            logger.info(f"User logged in successfully: {email}")
            return user
            
        except Exception as e:
            logger.error(f"Login error: {str(e)}", exc_info=True)
            return None
    
    @staticmethod
    async def get_user_by_id(
        db: AsyncSession,
        user_id: str
    ) -> Optional[User]:
        """
        Get user by ID
        
        Args:
            db: Database session
            user_id: User ID
            
        Returns:
            User object or None
        """
        try:
            result = await db.execute(
                select(User).where(User.id == user_id)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching user by ID: {str(e)}")
            return None
    
    @staticmethod
    async def get_user_by_email(
        db: AsyncSession,
        email: str
    ) -> Optional[User]:
        """
        Get user by email
        
        Args:
            db: Database session
            email: User email
            
        Returns:
            User object or None
        """
        try:
            email = email.lower().strip()
            result = await db.execute(
                select(User).where(User.email == email)
            )
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error fetching user by email: {str(e)}")
            return None
    
    @staticmethod
    def create_token_response(user: User) -> TokenResponse:
        """
        Create token response for user
        
        Args:
            user: User object
            
        Returns:
            TokenResponse with access and refresh tokens
        """
        try:
            user_id_str = str(user.id)
            
            # Extract role value
            role_value = user.role.value if hasattr(user.role, "value") else str(user.role)
            
            # Create access token
            access_token = create_access_token(
                data={
                    "sub": user_id_str,
                    "email": user.email,
                    "role": role_value
                }
            )
            
            # Create refresh token
            refresh_token = create_refresh_token(
                data={
                    "sub": user_id_str,
                    "type": "refresh"
                }
            )
            
            # Create user response
            user_response = UserResponse(
                id=user_id_str,
                name=user.name,
                email=user.email,
                role=role_value,
                is_active=user.is_active,
                is_verified=user.is_verified,
                created_at=user.created_at,
            )
            
            return TokenResponse(
                access_token=access_token,
                refresh_token=refresh_token,
                token_type="bearer",
                user=user_response,
            )
            
        except Exception as e:
            logger.error(f"Error creating token response: {str(e)}", exc_info=True)
            raise ValueError(f"Failed to create authentication tokens: {str(e)}")

