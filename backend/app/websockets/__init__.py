"""
WebSocket package for real-time features
"""
from .manager import ConnectionManager, get_connection_manager

__all__ = ["ConnectionManager", "get_connection_manager"]
