from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from app.db.database import get_db
from app.schemas.order import OrderResponse, OrderStatusUpdate
from app.services.order import OrderService
from app.models.user import User
from app.models.order import Order
from app.models.product import Product
from app.api.dependencies import get_current_admin_user
from typing import List, Dict
from uuid import UUID

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/dashboard/stats")
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    # Total Users
    result = await db.execute(select(func.count(User.id)))
    total_users = result.scalar()
    
    # Total Orders
    result = await db.execute(select(func.count(Order.id)))
    total_orders = result.scalar()
    
    # Total Products
    result = await db.execute(select(func.count(Product.id)))
    total_products = result.scalar()
    
    # Low Stock Products
    result = await db.execute(select(func.count(Product.id)).where(Product.stock < 5))
    low_stock = result.scalar()

    return {
        "total_users": total_users,
        "total_orders": total_orders,
        "total_products": total_products,
        "low_stock_products": low_stock
    }

@router.get("/orders", response_model=List[OrderResponse])
async def admin_get_all_orders(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    return await OrderService.get_all_orders(db)

@router.patch("/orders/{order_id}/status", response_model=OrderResponse)
async def admin_update_order_status(
    order_id: UUID,
    status_data: OrderStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    order = await OrderService.get_order_by_id(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    order.status = status_data.status
    await db.commit()
    await db.refresh(order)
    return order
