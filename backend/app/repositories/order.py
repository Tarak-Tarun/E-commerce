"""
Order repository
"""
from typing import Optional, List
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.order import Order, OrderItem
from app.models.enums import OrderStatus, PaymentStatus
from app.repositories.base import BaseRepository


class OrderRepository(BaseRepository[Order]):
    """
    Repository for Order model operations
    """
    
    def __init__(self, db: AsyncSession):
        super().__init__(Order, db)
    
    async def get_by_id_with_items(self, order_id: str) -> Optional[Order]:
        """
        Get order by ID with items loaded
        
        Args:
            order_id: Order ID
            
        Returns:
            Order with items or None
        """
        result = await self.db.execute(
            select(Order)
            .options(selectinload(Order.items))
            .where(Order.id == order_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_user(
        self,
        user_id: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[Order]:
        """
        Get orders by user
        
        Args:
            user_id: User ID
            skip: Number of records to skip
            limit: Maximum number of records
            
        Returns:
            List of orders
        """
        result = await self.db.execute(
            select(Order)
            .options(selectinload(Order.items))
            .where(Order.user_id == user_id)
            .offset(skip)
            .limit(limit)
            .order_by(Order.created_at.desc())
        )
        return list(result.scalars().all())
    
    async def get_by_status(
        self,
        status: OrderStatus,
        skip: int = 0,
        limit: int = 100
    ) -> List[Order]:
        """
        Get orders by status
        
        Args:
            status: Order status
            skip: Number of records to skip
            limit: Maximum number of records
            
        Returns:
            List of orders
        """
        result = await self.db.execute(
            select(Order)
            .options(selectinload(Order.items))
            .where(Order.status == status)
            .offset(skip)
            .limit(limit)
            .order_by(Order.created_at.desc())
        )
        return list(result.scalars().all())
    
    async def get_pending_orders(
        self,
        skip: int = 0,
        limit: int = 100
    ) -> List[Order]:
        """
        Get pending orders
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records
            
        Returns:
            List of pending orders
        """
        return await self.get_by_status(OrderStatus.PENDING, skip, limit)
    
    async def update_status(
        self,
        order_id: str,
        status: OrderStatus
    ) -> Optional[Order]:
        """
        Update order status
        
        Args:
            order_id: Order ID
            status: New status
            
        Returns:
            Updated order or None
        """
        return await self.update(order_id, {"status": status})
    
    async def update_payment_status(
        self,
        order_id: str,
        payment_status: PaymentStatus
    ) -> Optional[Order]:
        """
        Update payment status
        
        Args:
            order_id: Order ID
            payment_status: New payment status
            
        Returns:
            Updated order or None
        """
        return await self.update(order_id, {"payment_status": payment_status})
    
    async def get_user_order_count(self, user_id: str) -> int:
        """
        Get total number of orders for a user
        
        Args:
            user_id: User ID
            
        Returns:
            Number of orders
        """
        return await self.count({"user_id": user_id})
    
    async def get_user_total_spent(self, user_id: str) -> float:
        """
        Get total amount spent by user
        
        Args:
            user_id: User ID
            
        Returns:
            Total amount
        """
        from sqlalchemy import func
        
        result = await self.db.execute(
            select(func.sum(Order.total_amount))
            .where(
                and_(
                    Order.user_id == user_id,
                    Order.payment_status == PaymentStatus.PAID
                )
            )
        )
        total = result.scalar_one_or_none()
        return float(total) if total else 0.0


class OrderItemRepository(BaseRepository[OrderItem]):
    """
    Repository for OrderItem model operations
    """
    
    def __init__(self, db: AsyncSession):
        super().__init__(OrderItem, db)
    
    async def get_by_order(self, order_id: str) -> List[OrderItem]:
        """
        Get order items by order ID
        
        Args:
            order_id: Order ID
            
        Returns:
            List of order items
        """
        result = await self.db.execute(
            select(OrderItem).where(OrderItem.order_id == order_id)
        )
        return list(result.scalars().all())
    
    async def get_by_product(
        self,
        product_id: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[OrderItem]:
        """
        Get order items by product
        
        Args:
            product_id: Product ID
            skip: Number of records to skip
            limit: Maximum number of records
            
        Returns:
            List of order items
        """
        result = await self.db.execute(
            select(OrderItem)
            .where(OrderItem.product_id == product_id)
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())
