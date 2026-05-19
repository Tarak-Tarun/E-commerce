"""
WebSocket route handlers
"""
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from typing import Optional
from app.websockets.manager import get_connection_manager
from app.core.security import verify_token
from app.api.dependencies import get_current_user_ws

logger = logging.getLogger(__name__)

router = APIRouter()


@router.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    token: Optional[str] = Query(None)
):
    """
    Main WebSocket endpoint for real-time communication
    
    Query params:
        token: JWT authentication token
    """
    manager = get_connection_manager()
    user_id = None
    
    try:
        # Authenticate user
        if not token:
            await websocket.close(code=1008, reason="Authentication required")
            return
        
        payload = verify_token(token)
        if not payload:
            await websocket.close(code=1008, reason="Invalid token")
            return
        
        user_id = payload.get("sub")
        if not user_id:
            await websocket.close(code=1008, reason="Invalid token payload")
            return
        
        # Connect user
        await manager.connect(websocket, user_id)
        
        # Send welcome message
        await manager.send_to_connection({
            "type": "connection",
            "status": "connected",
            "message": "WebSocket connection established"
        }, websocket)
        
        # Listen for messages
        while True:
            data = await websocket.receive_text()
            
            # Echo message back (for testing)
            await manager.send_to_connection({
                "type": "echo",
                "data": data
            }, websocket)
            
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected for user {user_id}")
        if user_id:
            manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}", exc_info=True)
        if user_id:
            manager.disconnect(websocket)


@router.websocket("/ws/notifications")
async def notifications_websocket(
    websocket: WebSocket,
    token: Optional[str] = Query(None)
):
    """
    WebSocket endpoint specifically for notifications
    
    Query params:
        token: JWT authentication token
    """
    manager = get_connection_manager()
    user_id = None
    
    try:
        # Authenticate user
        if not token:
            await websocket.close(code=1008, reason="Authentication required")
            return
        
        payload = verify_token(token)
        if not payload:
            await websocket.close(code=1008, reason="Invalid token")
            return
        
        user_id = payload.get("sub")
        if not user_id:
            await websocket.close(code=1008, reason="Invalid token payload")
            return
        
        # Connect user
        await manager.connect(websocket, user_id, {"type": "notifications"})
        
        # Send welcome message
        await manager.send_to_connection({
            "type": "connection",
            "status": "connected",
            "channel": "notifications",
            "message": "Connected to notifications channel"
        }, websocket)
        
        # Keep connection alive
        while True:
            await websocket.receive_text()
            
    except WebSocketDisconnect:
        logger.info(f"Notifications WebSocket disconnected for user {user_id}")
        if user_id:
            manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"Notifications WebSocket error: {str(e)}", exc_info=True)
        if user_id:
            manager.disconnect(websocket)


@router.websocket("/ws/orders/{order_id}")
async def order_tracking_websocket(
    websocket: WebSocket,
    order_id: str,
    token: Optional[str] = Query(None)
):
    """
    WebSocket endpoint for real-time order tracking
    
    Path params:
        order_id: Order ID to track
        
    Query params:
        token: JWT authentication token
    """
    manager = get_connection_manager()
    user_id = None
    
    try:
        # Authenticate user
        if not token:
            await websocket.close(code=1008, reason="Authentication required")
            return
        
        payload = verify_token(token)
        if not payload:
            await websocket.close(code=1008, reason="Invalid token")
            return
        
        user_id = payload.get("sub")
        if not user_id:
            await websocket.close(code=1008, reason="Invalid token payload")
            return
        
        # TODO: Verify user has access to this order
        
        # Connect user
        await manager.connect(
            websocket,
            user_id,
            {"type": "order_tracking", "order_id": order_id}
        )
        
        # Send welcome message
        await manager.send_to_connection({
            "type": "connection",
            "status": "connected",
            "channel": "order_tracking",
            "order_id": order_id,
            "message": f"Connected to order {order_id} tracking"
        }, websocket)
        
        # Keep connection alive
        while True:
            await websocket.receive_text()
            
    except WebSocketDisconnect:
        logger.info(f"Order tracking WebSocket disconnected for user {user_id}, order {order_id}")
        if user_id:
            manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"Order tracking WebSocket error: {str(e)}", exc_info=True)
        if user_id:
            manager.disconnect(websocket)
