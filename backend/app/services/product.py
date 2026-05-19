from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, and_
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate
from typing import List, Optional, Tuple
from uuid import UUID

class ProductService:
    @staticmethod
    async def get_products(
        db: AsyncSession,
        page: int = 1,
        limit: int = 12,
        search: Optional[str] = None,
        category: Optional[UUID] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        sort: Optional[str] = None,
        seller_id: Optional[UUID] = None
    ) -> Tuple[List[Product], int]:
        query = select(Product).where(Product.is_active == True)
        
        if seller_id:
            # For sellers, show their products (active or not)
            query = select(Product).where(Product.seller_id == seller_id)
        
        if search:
            query = query.where(Product.name.ilike(f"%{search}%"))
        
        if category:
            query = query.where(Product.category_id == category)
            
        if min_price is not None:
            query = query.where(Product.price >= min_price)
            
        if max_price is not None:
            query = query.where(Product.price <= max_price)

        # Count total
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await db.execute(count_query)
        total = total_result.scalar()

        # Sorting
        if sort == "price_asc":
            query = query.order_by(Product.price.asc())
        elif sort == "price_desc":
            query = query.order_by(Product.price.desc())
        else:
            query = query.order_by(Product.created_at.desc())

        # Pagination
        query = query.offset((page - 1) * limit).limit(limit)
        
        result = await db.execute(query)
        products = result.scalars().all()
        
        return products, total

    @staticmethod
    async def get_by_id(db: AsyncSession, product_id: UUID) -> Optional[Product]:
        result = await db.execute(select(Product).where(Product.id == product_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def create(db: AsyncSession, product_data: ProductCreate, seller_id: UUID) -> Product:
        product = Product(**product_data.dict(), seller_id=seller_id)
        db.add(product)
        await db.commit()
        await db.refresh(product)
        return product

    @staticmethod
    async def update(db: AsyncSession, product_id: UUID, product_data: ProductUpdate, seller_id: UUID) -> Optional[Product]:
        result = await db.execute(
            select(Product).where(and_(Product.id == product_id, Product.seller_id == seller_id))
        )
        product = result.scalar_one_or_none()
        
        if not product:
            return None
            
        update_data = product_data.dict(exclude_unset=True)
        for key, value in update_data.items():
            setattr(product, key, value)
            
        await db.commit()
        await db.refresh(product)
        return product

    @staticmethod
    async def delete(db: AsyncSession, product_id: UUID, seller_id: UUID) -> bool:
        result = await db.execute(
            select(Product).where(and_(Product.id == product_id, Product.seller_id == seller_id))
        )
        product = result.scalar_one_or_none()
        
        if not product:
            return False
            
        await db.delete(product)
        await db.commit()
        return True

    @staticmethod
    async def get_seller_stats(db: AsyncSession, seller_id: UUID) -> dict:
        # Total products
        result = await db.execute(select(func.count(Product.id)).where(Product.seller_id == seller_id))
        total_products = result.scalar()
        
        # Low stock products (less than 5)
        result = await db.execute(
            select(Product.id).where(and_(Product.seller_id == seller_id, Product.stock < 5))
        )
        low_stock_ids = result.scalars().all()
        
        # We'll need OrderItem to calculate total sales and total orders
        # For now return placeholders if OrderItem is not yet fully linked
        return {
            "total_products": total_products,
            "total_orders": 0, # Placeholder
            "total_sales": 0.0, # Placeholder
            "low_stock_products": low_stock_ids
        }
