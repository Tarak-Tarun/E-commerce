from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.schemas.product import ProductResponse, ProductListResponse
from app.schemas.order import OrderResponse, SellerOrderStats
from app.services.product import ProductService
from app.services.order import OrderService
from app.api.dependencies import get_current_seller_user
from typing import List
from uuid import UUID

router = APIRouter(prefix="/seller", tags=["seller"])

@router.get("/products", response_model=List[ProductResponse])
async def get_seller_products(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_seller_user)
):
    products, _ = await ProductService.get_products(db, seller_id=current_user.id)
    return products

@router.get("/orders", response_model=List[OrderResponse])
async def get_seller_orders(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_seller_user)
):
    return await OrderService.get_seller_orders(db, current_user.id)

@router.get("/stats", response_model=SellerOrderStats)
async def get_seller_stats(
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_seller_user)
):
    stats = await ProductService.get_seller_stats(db, current_user.id)
    return stats
