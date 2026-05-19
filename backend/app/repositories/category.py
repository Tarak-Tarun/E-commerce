"""
Category repository
"""
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.category import Category
from app.repositories.base import BaseRepository


class CategoryRepository(BaseRepository[Category]):
    """
    Repository for Category model operations
    """
    
    def __init__(self, db: AsyncSession):
        super().__init__(Category, db)
    
    async def get_by_name(self, name: str) -> Optional[Category]:
        """
        Get category by name
        
        Args:
            name: Category name
            
        Returns:
            Category instance or None
        """
        result = await self.db.execute(
            select(Category).where(Category.name == name)
        )
        return result.scalar_one_or_none()
    
    async def name_exists(self, name: str, exclude_id: Optional[str] = None) -> bool:
        """
        Check if category name already exists
        
        Args:
            name: Category name to check
            exclude_id: Optional category ID to exclude from check
            
        Returns:
            True if exists, False otherwise
        """
        query = select(Category).where(Category.name == name)
        
        if exclude_id:
            query = query.where(Category.id != exclude_id)
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none() is not None
    
    async def get_all_ordered(self) -> List[Category]:
        """
        Get all categories ordered by name
        
        Returns:
            List of categories
        """
        result = await self.db.execute(
            select(Category).order_by(Category.name)
        )
        return list(result.scalars().all())
