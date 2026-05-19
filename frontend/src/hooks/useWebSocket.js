/**
 * Custom hook for WebSocket connections
 */
import { useEffect, useRef, useCallback } from 'react'
import { useAuthStore } from '../store/authStore'
import WebSocketClient from '../api/websocket'

/**
 * Hook for WebSocket connection
 * @param {string} endpoint - WebSocket endpoint
 * @param {object} options - Configuration options
 * @returns {object} WebSocket utilities
 */
export const useWebSocket = (endpoint, options = {}) => {
  const { token } = useAuthStore()
  const wsRef = useRef(null)
  const listenersRef = useRef(new Map())
  const {
    autoConnect = true,
    onConnect,
    onDisconnect,
    onError,
    onMessage,
  } = options

  // Initialize WebSocket
  useEffect(() => {
    if (!token || !autoConnect) return

    // Create WebSocket instance
    wsRef.current = new WebSocketClient()

    // Setup event listeners
    if (onConnect) {
      wsRef.current.on('connection', onConnect)
    }

    if (onDisconnect) {
      wsRef.current.on('close', onDisconnect)
    }

    if (onError) {
      wsRef.current.on('error', onError)
    }

    if (onMessage) {
      wsRef.current.on('message', onMessage)
    }

    // Connect
    wsRef.current.connect(endpoint, token)

    // Cleanup
    return () => {
      if (wsRef.current) {
        wsRef.current.disconnect()
      }
    }
  }, [token, endpoint, autoConnect])

  // Send message
  const send = useCallback((data) => {
    if (wsRef.current) {
      wsRef.current.send(data)
    }
  }, [])

  // Subscribe to event
  const on = useCallback((event, callback) => {
    if (wsRef.current) {
      wsRef.current.on(event, callback)
      
      // Store listener for cleanup
      if (!listenersRef.current.has(event)) {
        listenersRef.current.set(event, [])
      }
      listenersRef.current.get(event).push(callback)
    }
  }, [])

  // Unsubscribe from event
  const off = useCallback((event, callback) => {
    if (wsRef.current) {
      wsRef.current.off(event, callback)
    }
  }, [])

  // Check connection status
  const isConnected = useCallback(() => {
    return wsRef.current ? wsRef.current.isConnected() : false
  }, [])

  // Manual connect
  const connect = useCallback(() => {
    if (wsRef.current && token) {
      wsRef.current.connect(endpoint, token)
    }
  }, [endpoint, token])

  // Manual disconnect
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.disconnect()
    }
  }, [])

  return {
    send,
    on,
    off,
    isConnected,
    connect,
    disconnect,
  }
}

/**
 * Hook for notifications WebSocket
 * @param {function} onNotification - Callback for notifications
 * @returns {object} WebSocket utilities
 */
export const useNotificationsWebSocket = (onNotification) => {
  return useWebSocket('/ws/notifications', {
    autoConnect: true,
    onMessage: (data) => {
      if (data.type === 'notification' && onNotification) {
        onNotification(data)
      }
    },
  })
}

/**
 * Hook for order tracking WebSocket
 * @param {string} orderId - Order ID to track
 * @param {function} onUpdate - Callback for order updates
 * @returns {object} WebSocket utilities
 */
export const useOrderTrackingWebSocket = (orderId, onUpdate) => {
  return useWebSocket(`/ws/orders/${orderId}`, {
    autoConnect: !!orderId,
    onMessage: (data) => {
      if (data.type === 'order_update' && onUpdate) {
        onUpdate(data)
      }
    },
  })
}

export default useWebSocket
