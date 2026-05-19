from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse, ProductListResponse
from app.services.product import ProductService
from app.api.dependencies import get_current_user, get_current_seller_user
from typing import Optional, List
from uuid import UUID

router = APIRouter(prefix="/products", tags=["products"])

@router.get("/", response_model=List[ProductResponse])
async def get_products(
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=100),
    search: Optional[str] = None,
    category: Optional[UUID] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    products, _ = await ProductService.get_products(
        db, page, limit, search, category, min_price, max_price, sort
    )
    return products

@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: UUID, db: AsyncSession = Depends(get_db)):
    product = await ProductService.get_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    product_data: ProductCreate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_seller_user)
):
    return await ProductService.create(db, product_data, current_user.id)

@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: UUID,
    product_data: ProductUpdate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_seller_user)
):
    product = await ProductService.update(db, product_id, product_data, current_user.id)
    if not product:
        raise HTTPException(status_code=403, detail="Not authorized to update this product or product not found")
    return product

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_seller_user)
):
    success = await ProductService.delete(db, product_id, current_user.id)
    if not success:
        raise HTTPException(status_code=403, detail="Not authorized to delete this product or product not found")
    return None
