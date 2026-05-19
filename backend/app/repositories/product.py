"""
Product repository
"""
from typing import Optional, List
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.product import Product
from app.repositories.base import BaseRepository


class ProductRepository(BaseRepository[Product]):
    """
    Repository for Product model operations
    """
    
    def __init__(self, db: AsyncSession):
        super().__init__(Product, db)
    
    async def get_by_seller(
        self,
        seller_id: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[Product]:
        """
        Get products by seller
        
        Args:
            seller_id: Seller user ID
            skip: Number of records to skip
            limit: Maximum number of records
            
        Returns:
            List of products
        """
        result = await self.db.execute(
            select(Product)
            .where(Product.seller_id == seller_id)
            .offset(skip)
            .limit(limit)
            .order_by(Product.created_at.desc())
        )
        return list(result.scalars().all())
    
    async def get_by_category(
        self,
        category_id: str,
        skip: int = 0,
        limit: int = 100,
        active_only: bool = True
    ) -> List[Product]:
        """
        Get products by category
        
        Args:
            category_id: Category ID
            skip: Number of records to skip
            limit: Maximum number of records
            active_only: Only return active products
            
        Returns:
            List of products
        """
        query = select(Product).where(Product.category_id == category_id)
        
        if active_only:
            query = query.where(Product.is_active == True)
        
        query = query.offset(skip).limit(limit).order_by(Product.created_at.desc())
        
        result = await self.db.execute(query)
        return list(result.scalars().all())
    
    async def search(
        self,
        search_term: str,
        skip: int = 0,
        limit: int = 100,
        active_only: bool = True
    ) -> List[Product]:
        """
        Search products by name or description
        
        Args:
            search_term: Search term
            skip: Number of records to skip
            limit: Maximum number of records
            active_only: Only return active products
            
        Returns:
            List of matching products
        """
        search_pattern = f"%{search_term}%"
        
        query = select(Product).where(
            or_(
                Product.name.ilike(search_pattern),
                Product.description.ilike(search_pattern)
            )
        )
        
        if active_only:
            query = query.where(Product.is_active == True)
        
        query = query.offset(skip).limit(limit).order_by(Product.created_at.desc())
        
        result = await self.db.execute(query)
        return list(result.scalars().all())
    
    async def get_active_products(
        self,
        skip: int = 0,
        limit: int = 100
    ) -> List[Product]:
        """
        Get active products
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records
            
        Returns:
            List of active products
        """
        result = await self.db.execute(
            select(Product)
            .where(Product.is_active == True)
            .offset(skip)
            .limit(limit)
            .order_by(Product.created_at.desc())
        )
        return list(result.scalars().all())
    
    async def get_in_stock_products(
        self,
        skip: int = 0,
        limit: int = 100
    ) -> List[Product]:
        """
        Get products that are in stock
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records
            
        Returns:
            List of in-stock products
        """
        result = await self.db.execute(
            select(Product)
            .where(
                and_(
                    Product.is_active == True,
                    Product.stock > 0
                )
            )
            .offset(skip)
            .limit(limit)
            .order_by(Product.created_at.desc())
        )
        return list(result.scalars().all())
    
    async def update_stock(
        self,
        product_id: str,
        quantity_change: int
    ) -> Optional[Product]:
        """
        Update product stock
        
        Args:
            product_id: Product ID
            quantity_change: Amount to add (positive) or subtract (negative)
            
        Returns:
            Updated product or None
        """
        product = await self.get_by_id(product_id)
        if not product:
            return None
        
        new_stock = product.stock + quantity_change
        if new_stock < 0:
            new_stock = 0
        
        return await self.update(product_id, {"stock": new_stock})
    
    async def check_stock_availability(
        self,
        product_id: str,
        quantity: int
    ) -> bool:
        """
        Check if product has enough stock
        
        Args:
            product_id: Product ID
            quantity: Required quantity
            
        Returns:
            True if enough stock available
        """
        product = await self.get_by_id(product_id)
        if not product:
            return False
        
        return product.stock >= quantity and product.is_active
    
    async def deactivate_product(self, product_id: str) -> Optional[Product]:
        """
        Deactivate product
        
        Args:
            product_id: Product ID
            
        Returns:
            Updated product or None
        """
        return await self.update(product_id, {"is_active": False})
    
    async def activate_product(self, product_id: str) -> Optional[Product]:
        """
        Activate product
        
        Args:
            product_id: Product ID
            
        Returns:
            Updated product or None
        """
        return await self.update(product_id, {"is_active": True})
