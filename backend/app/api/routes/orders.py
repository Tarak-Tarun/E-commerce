from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.schemas.order import OrderCreate, OrderResponse, OrderItemResponse
from app.services.order import OrderService
from app.api.dependencies import get_current_user, get_current_admin_user
from typing import List
from uuid import UUID

router = APIRouter(prefix="/orders", tags=["orders"])

@router.get("/my-orders", response_model=List[OrderResponse])
async def get_my_orders(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Get all orders for the current logged-in user.
    """
    # OrderService.get_user_orders already sorts by created_at descending
    return await OrderService.get_user_orders(db, current_user.id)

@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def create_order(
    order_data: OrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return await OrderService.create_order(db, order_data, current_user.id)

@router.get("/", response_model=List[OrderResponse])
async def get_all_orders_for_user( # Renamed from get_user_orders for clarity with my-orders endpoint
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Get all orders for the current logged-in user.
    This endpoint serves the same purpose as /my-orders for regular users.
    For admin/seller roles, it might be intended to fetch all orders,
    but currently calls get_user_orders which fetches only current user's orders.
    If admin/seller role needs to see ALL orders, this function or OrderService needs adjustment.
    For now, it returns the current user's orders.
    """
    return await OrderService.get_user_orders(db, current_user.id)

@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    order = await OrderService.get_order_by_id(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    # Security check: only admin, or the user who placed the order can view it.
    if current_user.role.value != "admin" and order.user_id != current_user.id:
        # We might also allow seller to view it, but seller endpoint handles that.
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
        
    return order
