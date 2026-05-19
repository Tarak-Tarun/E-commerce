import uuid
from sqlalchemy import Enum as SQLAlchemyEnum
from app.models.enums import OrderStatus, PaymentStatus, PaymentMethod
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.schemas.order import OrderCreate
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy import (
    Column,
    String,
    Float,
    ForeignKey,
    DateTime,
    Integer   
)

from app.db.database import Base

class Order(Base):
    __tablename__ = "orders"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    user_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False
    )

    total_amount = Column(
        Float,
        nullable=False
    )

    status = Column(
        SQLAlchemyEnum(OrderStatus, name="order_status", values_callable=lambda obj: [e.value for e in obj]),
        default=OrderStatus.PENDING,
        nullable=False
    )

    payment_method = Column(
        SQLAlchemyEnum(PaymentMethod, name="payment_method", values_callable=lambda obj: [e.value for e in obj]),
        default=PaymentMethod.COD,
        nullable=False
    )

    payment_status = Column(
        SQLAlchemyEnum(PaymentStatus, name="payment_status", values_callable=lambda obj: [e.value for e in obj]),
        default=PaymentStatus.PENDING,
        nullable=False
    )

    shipping_address = Column(
        JSONB,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=func.now(),
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    # Relationships
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Order(id={self.id}, user_id={self.user_id}, status={self.status})>"


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    order_id = Column(
        UUID(as_uuid=True),
        ForeignKey("orders.id"),
        nullable=False
    )

    product_id = Column(
        UUID(as_uuid=True),
        ForeignKey("products.id"),
        nullable=False
    )

    quantity = Column(
        Integer,
        nullable=False
    )

    price = Column(
        Float,
        nullable=False
    ) # price at time of purchase

    product_title = Column(
        String,
        nullable=False
    )

    product_price = Column(
        Float,
        nullable=False
    )

    subtotal = Column(
        Float,
        nullable=False
    )

    # Relationships
    order = relationship("Order", back_populates="items")
    product = relationship("Product")

    def __repr__(self):
        return f"<OrderItem(id={self.id}, order_id={self.order_id}, product_id={self.product_id})>"
