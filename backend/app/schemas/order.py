from pydantic import BaseModel, Field
from typing import Optional, List
from uuid import UUID
from datetime import datetime
from app.models.enums import OrderStatus, PaymentStatus, PaymentMethod

# Assuming ProductResponse exists and has necessary fields like name and price.
# If not, we might need to define a minimal ProductSummaryResponse or rely on direct fields.
# Based on previous tasks, OrderItem model now has product_title, product_price, subtotal.
# We should expose these directly on OrderItemResponse.

class OrderItemBase(BaseModel):
    product_id: UUID
    quantity: int
    price: float # This is the price per unit at the time of order

class OrderItemResponse(OrderItemBase):
    id: UUID = Field(alias="id") # Explicitly map model's id
    product_title: str
    product_price: float # Price per unit stored in order item
    subtotal: float

    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    total_amount: float
    status: OrderStatus = OrderStatus.PENDING
    payment_method: PaymentMethod = PaymentMethod.COD
    payment_status: PaymentStatus = PaymentStatus.PENDING

class ShippingAddress(BaseModel):
    street: str
    city: str
    state: str
    zipcode: str
    country: str
    
class OrderCreate(BaseModel):
    items: List[OrderItemBase]
    shipping_address: Optional[ShippingAddress] = None
    notes: Optional[str] = None
    address_id: Optional[str] = None

class OrderResponse(OrderBase):
    id: UUID
    user_id: UUID
    shipping_address: Optional[dict] = None
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True

class OrderStatusUpdate(BaseModel):
    status: OrderStatus

class SellerOrderStats(BaseModel):
    total_products: int
    total_orders: int
    total_sales: float
    low_stock_products: List[UUID]
