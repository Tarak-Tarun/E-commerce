"""
WebSocket connection manager for real-time features
"""
import json
import logging
from typing import Dict, List, Set, Optional
from fastapi import WebSocket
from datetime import datetime

logger = logging.getLogger(__name__)


class ConnectionManager:
    """
    Manages WebSocket connections for real-time communication
    """
    
    def __init__(self):
        # Store active connections: {user_id: [websocket1, websocket2, ...]}
        self.active_connections: Dict[str, List[WebSocket]] = {}
        
        # Store connection metadata
        self.connection_metadata: Dict[WebSocket, dict] = {}
    
    async def connect(self, websocket: WebSocket, user_id: str, metadata: dict = None):
        """
        Accept and register a new WebSocket connection
        
        Args:
            websocket: WebSocket connection
            user_id: User ID
            metadata: Additional connection metadata
        """
        await websocket.accept()
        
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        
        self.active_connections[user_id].append(websocket)
        
        self.connection_metadata[websocket] = {
            "user_id": user_id,
            "connected_at": datetime.utcnow().isoformat(),
            **(metadata or {})
        }
        
        logger.info(f"WebSocket connected for user {user_id}. Total connections: {len(self.active_connections[user_id])}")
    
    def disconnect(self, websocket: WebSocket):
        """
        Remove a WebSocket connection
        
        Args:
            websocket: WebSocket connection to remove
        """
        metadata = self.connection_metadata.get(websocket, {})
        user_id = metadata.get("user_id")
        
        if user_id and user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            
            # Remove user entry if no more connections
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
        
        if websocket in self.connection_metadata:
            del self.connection_metadata[websocket]
        
        logger.info(f"WebSocket disconnected for user {user_id}")
    
    async def send_personal_message(self, message: dict, user_id: str):
        """
        Send message to a specific user (all their connections)
        
        Args:
            message: Message to send
            user_id: Target user ID
        """
        if user_id not in self.active_connections:
            logger.warning(f"No active connections for user {user_id}")
            return
        
        message_json = json.dumps(message)
        disconnected = []
        
        for websocket in self.active_connections[user_id]:
            try:
                await websocket.send_text(message_json)
            except Exception as e:
                logger.error(f"Error sending message to user {user_id}: {str(e)}")
                disconnected.append(websocket)
        
        # Clean up disconnected websockets
        for websocket in disconnected:
            self.disconnect(websocket)
    
    async def send_to_connection(self, message: dict, websocket: WebSocket):
        """
        Send message to a specific WebSocket connection
        
        Args:
            message: Message to send
            websocket: Target WebSocket connection
        """
        try:
            message_json = json.dumps(message)
            await websocket.send_text(message_json)
        except Exception as e:
            logger.error(f"Error sending message to connection: {str(e)}")
            self.disconnect(websocket)
    
    async def broadcast(self, message: dict, exclude_users: Set[str] = None):
        """
        Broadcast message to all connected users
        
        Args:
            message: Message to broadcast
            exclude_users: Set of user IDs to exclude from broadcast
        """
        exclude_users = exclude_users or set()
        message_json = json.dumps(message)
        
        for user_id, connections in list(self.active_connections.items()):
            if user_id in exclude_users:
                continue
            
            disconnected = []
            for websocket in connections:
                try:
                    await websocket.send_text(message_json)
                except Exception as e:
                    logger.error(f"Error broadcasting to user {user_id}: {str(e)}")
                    disconnected.append(websocket)
            
            # Clean up disconnected websockets
            for websocket in disconnected:
                self.disconnect(websocket)
    
    async def broadcast_to_users(self, message: dict, user_ids: List[str]):
        """
        Broadcast message to specific users
        
        Args:
            message: Message to broadcast
            user_ids: List of user IDs to send to
        """
        for user_id in user_ids:
            await self.send_personal_message(message, user_id)
    
    def get_active_users(self) -> List[str]:
        """
        Get list of users with active connections
        
        Returns:
            List of user IDs
        """
        return list(self.active_connections.keys())
    
    def get_connection_count(self, user_id: Optional[str] = None) -> int:
        """
        Get connection count
        
        Args:
            user_id: Optional user ID to get count for specific user
            
        Returns:
            Number of connections
        """
        if user_id:
            return len(self.active_connections.get(user_id, []))
        return sum(len(conns) for conns in self.active_connections.values())
    
    def is_user_online(self, user_id: str) -> bool:
        """
        Check if user has any active connections
        
        Args:
            user_id: User ID to check
            
        Returns:
            True if user is online, False otherwise
        """
        return user_id in self.active_connections and len(self.active_connections[user_id]) > 0


# Global connection manager instance
_connection_manager: Optional[ConnectionManager] = None


def get_connection_manager() -> ConnectionManager:
    """
    Get the global connection manager instance
    
    Returns:
        ConnectionManager instance
    """
    global _connection_manager
    if _connection_manager is None:
        _connection_manager = ConnectionManager()
    return _connection_manager
