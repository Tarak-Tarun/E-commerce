"""
Order-related Celery tasks
"""
import logging
from typing import Dict, Any
from datetime import datetime, timedelta
from sqlalchemy import select, and_
from .celery_app import celery_app
from app.db.database import async_session_maker
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.enums import OrderStatus, PaymentStatus
from app.repositories.order import OrderRepository
from app.repositories.product import ProductRepository

logger = logging.getLogger(__name__)


@celery_app.task(
    name="app.tasks.orders.process_order",
    bind=True,
    max_retries=3,
    default_retry_delay=60
)
def process_order(self, order_id: str) -> Dict[str, Any]:
    """
    Process order after creation
    
    Args:
        order_id: Order ID
        
    Returns:
        Task result
    """
    try:
        logger.info(f"Processing order {order_id}")
        
        # Import here to avoid circular imports
        import asyncio
        from app.tasks.email import send_order_confirmation
        from app.tasks.notifications import send_notification
        
        async def _process():
            async with async_session_maker() as db:
                order_repo = OrderRepository(db)
                product_repo = ProductRepository(db)
                
                # Get order with items
                order = await order_repo.get_by_id_with_items(order_id)
                if not order:
                    raise ValueError(f"Order {order_id} not found")
                
                # Validate inventory for all items
                for item in order.items:
                    available = await product_repo.check_stock_availability(
                        str(item.product_id),
                        item.quantity
                    )
                    if not available:
                        # Cancel order if stock not available
                        await order_repo.update_status(order_id, OrderStatus.CANCELLED)
                        await db.commit()
                        raise ValueError(f"Insufficient stock for product {item.product_id}")
                
                # Deduct inventory
                for item in order.items:
                    await product_repo.update_stock(
                        str(item.product_id),
                        -item.quantity
                    )
                
                # Update order status to processing
                await order_repo.update_status(order_id, OrderStatus.PROCESSING)
                await db.commit()
                
                # Get user info for notifications
                user = order.user
                
                return {
                    "order_id": order_id,
                    "user_email": user.email,
                    "user_name": user.name,
                    "total_amount": order.total_amount
                }
        
        # Run async function
        result = asyncio.run(_process())
        
        # Send confirmation email (async task)
        send_order_confirmation.delay(
            result["user_email"],
            result["user_name"],
            order_id,
            {"total": result["total_amount"]}
        )
        
        # Send notification
        send_notification.delay(
            order_id,
            "order_created",
            "Order Confirmed",
            f"Your order has been confirmed and is being processed."
        )
        
        logger.info(f"Order {order_id} processed successfully")
        
        return {
            "success": True,
            "message": f"Order {order_id} processed",
            "order_id": order_id
        }
        
    except Exception as e:
        logger.error(f"Failed to process order {order_id}: {str(e)}", exc_info=True)
        # Retry the task
        raise self.retry(exc=e)


@celery_app.task(
    name="app.tasks.orders.update_inventory",
    bind=True,
    max_retries=3
)
def update_inventory(self, product_id: str, quantity_change: int) -> Dict[str, Any]:
    """
    Update product inventory
    
    Args:
        product_id: Product ID
        quantity_change: Quantity to add (positive) or remove (negative)
        
    Returns:
        Task result
    """
    try:
        logger.info(f"Updating inventory for product {product_id}: {quantity_change}")
        
        import asyncio
        
        async def _update():
            async with async_session_maker() as db:
                product_repo = ProductRepository(db)
                product = await product_repo.update_stock(product_id, quantity_change)
                
                if not product:
                    raise ValueError(f"Product {product_id} not found")
                
                await db.commit()
                return product.stock
        
        new_stock = asyncio.run(_update())
        
        logger.info(f"Inventory updated for product {product_id}. New stock: {new_stock}")
        
        return {
            "success": True,
            "message": f"Inventory updated for product {product_id}",
            "new_stock": new_stock
        }
        
    except Exception as e:
        logger.error(f"Failed to update inventory: {str(e)}", exc_info=True)
        raise self.retry(exc=e)


@celery_app.task(name="app.tasks.orders.cleanup_expired_carts")
def cleanup_expired_carts() -> Dict[str, Any]:
    """
    Clean up expired shopping carts (older than 7 days)
    
    Returns:
        Task result
    """
    try:
        logger.info("Cleaning up expired carts")
        
        import asyncio
        from app.db.redis import get_redis_client
        
        async def _cleanup():
            redis = await get_redis_client()
            if not redis:
                logger.warning("Redis not available, skipping cart cleanup")
                return 0
            
            # Get all cart keys
            cart_keys = await redis.keys("cart:*")
            expired_count = 0
            
            for key in cart_keys:
                # Check TTL
                ttl = await redis.ttl(key)
                if ttl == -1:  # No expiration set
                    # Set expiration to 7 days
                    await redis.expire(key, 7 * 24 * 3600)
                elif ttl == -2:  # Key doesn't exist
                    expired_count += 1
            
            return expired_count
        
        count = asyncio.run(_cleanup())
        
        logger.info(f"Cleaned up {count} expired carts")
        
        return {
            "success": True,
            "message": f"Cleaned up {count} expired carts",
            "count": count
        }
        
    except Exception as e:
        logger.error(f"Failed to cleanup expired carts: {str(e)}", exc_info=True)
        return {
            "success": False,
            "error": str(e)
        }


@celery_app.task(name="app.tasks.orders.cleanup_expired_sessions")
def cleanup_expired_sessions() -> Dict[str, Any]:
    """
    Clean up expired user sessions
    
    Returns:
        Task result
    """
    try:
        logger.info("Cleaning up expired sessions")
        
        import asyncio
        from app.db.redis import get_redis_client
        
        async def _cleanup():
            redis = await get_redis_client()
            if not redis:
                return 0
            
            # Get all session keys
            session_keys = await redis.keys("session:*")
            expired_count = 0
            
            for key in session_keys:
                ttl = await redis.ttl(key)
                if ttl == -2:  # Key doesn't exist
                    expired_count += 1
            
            return expired_count
        
        count = asyncio.run(_cleanup())
        
        logger.info(f"Cleaned up {count} expired sessions")
        
        return {
            "success": True,
            "message": f"Cleaned up {count} expired sessions",
            "count": count
        }
        
    except Exception as e:
        logger.error(f"Failed to cleanup expired sessions: {str(e)}", exc_info=True)
        return {
            "success": False,
            "error": str(e)
        }


@celery_app.task(name="app.tasks.orders.generate_daily_sales_report")
def generate_daily_sales_report() -> Dict[str, Any]:
    """
    Generate daily sales report
    
    Returns:
        Task result
    """
    try:
        yesterday = datetime.utcnow() - timedelta(days=1)
        start_date = yesterday.replace(hour=0, minute=0, second=0, microsecond=0)
        end_date = yesterday.replace(hour=23, minute=59, second=59, microsecond=999999)
        
        return generate_sales_report(
            start_date.isoformat(),
            end_date.isoformat()
        )
        
    except Exception as e:
        logger.error(f"Failed to generate daily sales report: {str(e)}", exc_info=True)
        return {
            "success": False,
            "error": str(e)
        }


@celery_app.task(name="app.tasks.orders.generate_sales_report")
def generate_sales_report(start_date: str, end_date: str) -> Dict[str, Any]:
    """
    Generate sales report for date range
    
    Args:
        start_date: Start date (ISO format)
        end_date: End date (ISO format)
        
    Returns:
        Task result
    """
    try:
        logger.info(f"Generating sales report from {start_date} to {end_date}")
        
        import asyncio
        from sqlalchemy import func
        
        start = datetime.fromisoformat(start_date)
        end = datetime.fromisoformat(end_date)
        
        async def _generate():
            async with async_session_maker() as db:
                # Get total orders
                total_orders_result = await db.execute(
                    select(func.count(Order.id))
                    .where(
                        and_(
                            Order.created_at >= start,
                            Order.created_at <= end
                        )
                    )
                )
                total_orders = total_orders_result.scalar_one()
                
                # Get total revenue
                total_revenue_result = await db.execute(
                    select(func.sum(Order.total_amount))
                    .where(
                        and_(
                            Order.created_at >= start,
                            Order.created_at <= end,
                            Order.payment_status == PaymentStatus.PAID
                        )
                    )
                )
                total_revenue = total_revenue_result.scalar_one_or_none() or 0
                
                # Get orders by status
                status_result = await db.execute(
                    select(Order.status, func.count(Order.id))
                    .where(
                        and_(
                            Order.created_at >= start,
                            Order.created_at <= end
                        )
                    )
                    .group_by(Order.status)
                )
                orders_by_status = {
                    status.value: count for status, count in status_result.all()
                }
                
                return {
                    "total_orders": total_orders,
                    "total_revenue": float(total_revenue),
                    "orders_by_status": orders_by_status,
                    "period": {
                        "start": start_date,
                        "end": end_date
                    }
                }
        
        report = asyncio.run(_generate())
        
        logger.info(f"Sales report generated: {report['total_orders']} orders, ${report['total_revenue']:.2f} revenue")
        
        return {
            "success": True,
            "message": "Sales report generated",
            "report": report
        }
        
    except Exception as e:
        logger.error(f"Failed to generate sales report: {str(e)}", exc_info=True)
        return {
            "success": False,
            "error": str(e)
        }
