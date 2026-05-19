from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.category import Category
from app.schemas.category import CategoryCreate
from typing import List, Optional
from uuid import UUID

class CategoryService:
    @staticmethod
    async def get_all(db: AsyncSession) -> List[Category]:
        result = await db.execute(select(Category).order_by(Category.name))
        return result.scalars().all()

    @staticmethod
    async def get_by_id(db: AsyncSession, category_id: UUID) -> Optional[Category]:
        result = await db.execute(select(Category).where(Category.id == category_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def create(db: AsyncSession, category_data: CategoryCreate) -> Category:
        category = Category(**category_data.dict())
        db.add(category)
        await db.commit()
        await db.refresh(category)
        return category
