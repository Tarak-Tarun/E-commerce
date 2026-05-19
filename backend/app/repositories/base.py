"""
Base repository with common CRUD operations
"""
from typing import Generic, TypeVar, Type, Optional, List, Any, Dict
from sqlalchemy import select, update, delete, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import DeclarativeMeta
from app.db.database import Base

ModelType = TypeVar("ModelType", bound=Base)


class BaseRepository(Generic[ModelType]):
    """
    Base repository with common database operations
    """
    
    def __init__(self, model: Type[ModelType], db: AsyncSession):
        """
        Initialize repository
        
        Args:
            model: SQLAlchemy model class
            db: Database session
        """
        self.model = model
        self.db = db
    
    async def get_by_id(self, id: Any) -> Optional[ModelType]:
        """
        Get record by ID
        
        Args:
            id: Record ID
            
        Returns:
            Model instance or None
        """
        result = await self.db.execute(
            select(self.model).where(self.model.id == id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_ids(self, ids: List[Any]) -> List[ModelType]:
        """
        Get multiple records by IDs
        
        Args:
            ids: List of record IDs
            
        Returns:
            List of model instances
        """
        result = await self.db.execute(
            select(self.model).where(self.model.id.in_(ids))
        )
        return list(result.scalars().all())
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        order_by: Optional[str] = None
    ) -> List[ModelType]:
        """
        Get all records with pagination
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            order_by: Column name to order by
            
        Returns:
            List of model instances
        """
        query = select(self.model).offset(skip).limit(limit)
        
        if order_by:
            if order_by.startswith("-"):
                # Descending order
                column = getattr(self.model, order_by[1:])
                query = query.order_by(column.desc())
            else:
                # Ascending order
                column = getattr(self.model, order_by)
                query = query.order_by(column)
        
        result = await self.db.execute(query)
        return list(result.scalars().all())
    
    async def get_by_filter(
        self,
        filters: Dict[str, Any],
        skip: int = 0,
        limit: int = 100
    ) -> List[ModelType]:
        """
        Get records by filter criteria
        
        Args:
            filters: Dictionary of column:value pairs
            skip: Number of records to skip
            limit: Maximum number of records to return
            
        Returns:
            List of model instances
        """
        query = select(self.model)
        
        for key, value in filters.items():
            if hasattr(self.model, key):
                query = query.where(getattr(self.model, key) == value)
        
        query = query.offset(skip).limit(limit)
        result = await self.db.execute(query)
        return list(result.scalars().all())
    
    async def count(self, filters: Optional[Dict[str, Any]] = None) -> int:
        """
        Count records
        
        Args:
            filters: Optional filter criteria
            
        Returns:
            Number of records
        """
        query = select(func.count()).select_from(self.model)
        
        if filters:
            for key, value in filters.items():
                if hasattr(self.model, key):
                    query = query.where(getattr(self.model, key) == value)
        
        result = await self.db.execute(query)
        return result.scalar_one()
    
    async def create(self, obj_in: Dict[str, Any]) -> ModelType:
        """
        Create new record
        
        Args:
            obj_in: Dictionary of model attributes
            
        Returns:
            Created model instance
        """
        db_obj = self.model(**obj_in)
        self.db.add(db_obj)
        await self.db.flush()
        await self.db.refresh(db_obj)
        return db_obj
    
    async def update(
        self,
        id: Any,
        obj_in: Dict[str, Any]
    ) -> Optional[ModelType]:
        """
        Update record
        
        Args:
            id: Record ID
            obj_in: Dictionary of attributes to update
            
        Returns:
            Updated model instance or None
        """
        await self.db.execute(
            update(self.model)
            .where(self.model.id == id)
            .values(**obj_in)
        )
        await self.db.flush()
        return await self.get_by_id(id)
    
    async def delete(self, id: Any) -> bool:
        """
        Delete record
        
        Args:
            id: Record ID
            
        Returns:
            True if deleted, False if not found
        """
        result = await self.db.execute(
            delete(self.model).where(self.model.id == id)
        )
        await self.db.flush()
        return result.rowcount > 0
    
    async def exists(self, id: Any) -> bool:
        """
        Check if record exists
        
        Args:
            id: Record ID
            
        Returns:
            True if exists, False otherwise
        """
        result = await self.db.execute(
            select(func.count()).select_from(self.model).where(self.model.id == id)
        )
        return result.scalar_one() > 0
    
    async def bulk_create(self, objects: List[Dict[str, Any]]) -> List[ModelType]:
        """
        Create multiple records
        
        Args:
            objects: List of dictionaries with model attributes
            
        Returns:
            List of created model instances
        """
        db_objects = [self.model(**obj) for obj in objects]
        self.db.add_all(db_objects)
        await self.db.flush()
        
        for obj in db_objects:
            await self.db.refresh(obj)
        
        return db_objects
    
    async def bulk_update(
        self,
        updates: List[Dict[str, Any]]
    ) -> int:
        """
        Update multiple records
        
        Args:
            updates: List of dictionaries with 'id' and update values
            
        Returns:
            Number of updated records
        """
        count = 0
        for update_data in updates:
            id = update_data.pop("id")
            result = await self.db.execute(
                update(self.model)
                .where(self.model.id == id)
                .values(**update_data)
            )
            count += result.rowcount
        
        await self.db.flush()
        return count
