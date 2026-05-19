"""
User repository
"""
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User, UserRole
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    """
    Repository for User model operations
    """
    
    def __init__(self, db: AsyncSession):
        super().__init__(User, db)
    
    async def get_by_email(self, email: str) -> Optional[User]:
        """
        Get user by email
        
        Args:
            email: User email
            
        Returns:
            User instance or None
        """
        result = await self.db.execute(
            select(User).where(User.email == email)
        )
        return result.scalar_one_or_none()
    
    async def email_exists(self, email: str) -> bool:
        """
        Check if email already exists
        
        Args:
            email: Email to check
            
        Returns:
            True if exists, False otherwise
        """
        user = await self.get_by_email(email)
        return user is not None
    
    async def get_by_role(
        self,
        role: UserRole,
        skip: int = 0,
        limit: int = 100
    ) -> list[User]:
        """
        Get users by role
        
        Args:
            role: User role
            skip: Number of records to skip
            limit: Maximum number of records
            
        Returns:
            List of users
        """
        result = await self.db.execute(
            select(User)
            .where(User.role == role)
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())
    
    async def get_active_users(
        self,
        skip: int = 0,
        limit: int = 100
    ) -> list[User]:
        """
        Get active users
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records
            
        Returns:
            List of active users
        """
        result = await self.db.execute(
            select(User)
            .where(User.is_active == True)
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())
    
    async def activate_user(self, user_id: str) -> Optional[User]:
        """
        Activate user account
        
        Args:
            user_id: User ID
            
        Returns:
            Updated user or None
        """
        return await self.update(user_id, {"is_active": True})
    
    async def deactivate_user(self, user_id: str) -> Optional[User]:
        """
        Deactivate user account
        
        Args:
            user_id: User ID
            
        Returns:
            Updated user or None
        """
        return await self.update(user_id, {"is_active": False})
    
    async def verify_user(self, user_id: str) -> Optional[User]:
        """
        Verify user email
        
        Args:
            user_id: User ID
            
        Returns:
            Updated user or None
        """
        return await self.update(user_id, {"is_verified": True})
    
    async def update_role(self, user_id: str, role: UserRole) -> Optional[User]:
        """
        Update user role
        
        Args:
            user_id: User ID
            role: New role
            
        Returns:
            Updated user or None
        """
        return await self.update(user_id, {"role": role})
