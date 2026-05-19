from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import joinedload
from sqlalchemy import and_
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.enums import OrderStatus, PaymentStatus, PaymentMethod
from typing import List, Optional
from uuid import UUID
from fastapi import HTTPException, status
from app.schemas.order import OrderCreate, OrderStatusUpdate

class OrderService:
    @staticmethod
    async def create_order(db: AsyncSession, order_data: OrderCreate, user_id: UUID) -> Order:
        total_amount = 0
        order_items_to_create = []

        # 1. Validate stock and calculate total
        for item in order_data.items:
            result = await db.execute(select(Product).where(Product.id == item.product_id))
            product = result.scalar_one_or_none()
            
            if not product:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Product {item.product_id} not found")
            
            if product.stock < item.quantity:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Insufficient stock for {product.name}")
            
            # Use price from DB
            price = product.price
            total_amount += price * item.quantity
            
            order_items_to_create.append((product, item.quantity, price))

        # Handle shipping address (mock if empty, as we rely on address_id normally)
        shipping_addr = order_data.shipping_address.dict() if order_data.shipping_address else {"address_id": order_data.address_id}
        if order_data.notes:
            shipping_addr["notes"] = order_data.notes

        # 2. Create order
        db_order = Order(
            user_id=user_id, 
            total_amount=total_amount, 
            status=OrderStatus.PENDING,
            payment_method=PaymentMethod.COD,
            payment_status=PaymentStatus.PENDING,
            shipping_address=shipping_addr
        )
        db.add(db_order)
        await db.flush()

        # 3. Create order items and deduct stock
        for product, quantity, price in order_items_to_create:
            db_order_item = OrderItem(
                order_id=db_order.id,
                product_id=product.id,
                quantity=quantity,
                price=price,
                product_title=product.name,  # Add product title
                product_price=price,       # Add product price at time of purchase
                subtotal=price * quantity  # Add calculated subtotal
            )
            db.add(db_order_item)
            
            # Deduct stock
            product.stock -= quantity
            db.add(product)
            
        await db.commit()
        await db.refresh(db_order)
        
        # Load the order with items and products to return properly
        result = await db.execute(
            select(Order)
            .where(Order.id == db_order.id)
            .options(joinedload(Order.items).joinedload(OrderItem.product))
        )
        return result.scalars().unique().one()

    @staticmethod
    async def get_all_orders(db: AsyncSession) -> List[Order]:
        result = await db.execute(
            select(Order)
            .options(joinedload(Order.items).joinedload(OrderItem.product))
            .order_by(Order.created_at.desc())
        )
        return result.scalars().unique().all()

    @staticmethod
    async def get_user_orders(db: AsyncSession, user_id: UUID) -> List[Order]:
        result = await db.execute(
            select(Order)
            .where(Order.user_id == user_id)
            .options(joinedload(Order.items).joinedload(OrderItem.product))
            .order_by(Order.created_at.desc())
        )
        return result.scalars().unique().all()

    @staticmethod
    async def get_seller_orders(db: AsyncSession, seller_id: UUID) -> List[Order]:
        # Get orders that contain products from this seller
        result = await db.execute(
            select(Order)
            .join(OrderItem)
            .join(Product)
            .where(Product.seller_id == seller_id)
            .options(joinedload(Order.items).joinedload(OrderItem.product))
            .order_by(Order.created_at.desc())
        )
        return result.scalars().unique().all()

    @staticmethod
    async def get_order_by_id(db: AsyncSession, order_id: UUID) -> Optional[Order]:
        result = await db.execute(
            select(Order)
            .where(Order.id == order_id)
            .options(joinedload(Order.items).joinedload(OrderItem.product))
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def update_order_status(db: AsyncSession, order_id: UUID, status_data: OrderStatusUpdate, seller_id: UUID) -> Optional[Order]:
        # Verify that the seller has at least one product in this order
        result = await db.execute(
            select(Order)
            .join(OrderItem)
            .join(Product)
            .where(and_(Order.id == order_id, Product.seller_id == seller_id))
        )
        order = result.scalar_one_or_none()
        
        if not order:
            return None
            
        order.status = status_data.status
        await db.commit()
        await db.refresh(order)
        return order
