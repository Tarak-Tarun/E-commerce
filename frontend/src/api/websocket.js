/**
 * WebSocket client for real-time features
 */

class WebSocketClient {
  constructor() {
    this.ws = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 1000
    this.listeners = new Map()
    this.isConnecting = false
    this.shouldReconnect = true
  }

  /**
   * Connect to WebSocket server
   * @param {string} endpoint - WebSocket endpoint (e.g., '/ws', '/ws/notifications')
   * @param {string} token - JWT authentication token
   */
  connect(endpoint, token) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected')
      return
    }

    if (this.isConnecting) {
      console.log('WebSocket connection already in progress')
      return
    }

    this.isConnecting = true
    this.shouldReconnect = true

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = import.meta.env.VITE_WS_URL || window.location.host
    const wsUrl = `${protocol}//${host}${endpoint}?token=${token}`

    console.log('Connecting to WebSocket:', endpoint)

    try {
      this.ws = new WebSocket(wsUrl)

      this.ws.onopen = () => {
        console.log('WebSocket connected')
        this.isConnecting = false
        this.reconnectAttempts = 0
        this.emit('connection', { status: 'connected' })
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          console.log('WebSocket message received:', data)
          
          // Emit event based on message type
          if (data.type) {
            this.emit(data.type, data)
          }
          
          // Emit general message event
          this.emit('message', data)
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        this.isConnecting = false
        this.emit('error', error)
      }

      this.ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason)
        this.isConnecting = false
        this.emit('close', { code: event.code, reason: event.reason })

        // Attempt to reconnect
        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++
          const delay = this.reconnectDelay * this.reconnectAttempts
          console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
          
          setTimeout(() => {
            this.connect(endpoint, token)
          }, delay)
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('Max reconnection attempts reached')
          this.emit('reconnect_failed')
        }
      }
    } catch (error) {
      console.error('Error creating WebSocket:', error)
      this.isConnecting = false
      this.emit('error', error)
    }
  }

  /**
   * Send message through WebSocket
   * @param {object} data - Data to send
   */
  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    } else {
      console.error('WebSocket is not connected')
    }
  }

  /**
   * Close WebSocket connection
   */
  disconnect() {
    this.shouldReconnect = false
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.listeners.clear()
  }

  /**
   * Add event listener
   * @param {string} event - Event name
   * @param {function} callback - Callback function
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)
  }

  /**
   * Remove event listener
   * @param {string} event - Event name
   * @param {function} callback - Callback function
   */
  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  /**
   * Emit event to all listeners
   * @param {string} event - Event name
   * @param {any} data - Event data
   */
  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error(`Error in ${event} listener:`, error)
        }
      })
    }
  }

  /**
   * Check if WebSocket is connected
   * @returns {boolean}
   */
  isConnected() {
    return this.ws && this.ws.readyState === WebSocket.OPEN
  }
}

// Create singleton instances for different channels
export const mainWebSocket = new WebSocketClient()
export const notificationsWebSocket = new WebSocketClient()

/**
 * Connect to main WebSocket
 * @param {string} token - JWT token
 */
export const connectMainWebSocket = (token) => {
  mainWebSocket.connect('/ws', token)
}

/**
 * Connect to notifications WebSocket
 * @param {string} token - JWT token
 */
export const connectNotificationsWebSocket = (token) => {
  notificationsWebSocket.connect('/ws/notifications', token)
}

/**
 * Connect to order tracking WebSocket
 * @param {string} orderId - Order ID
 * @param {string} token - JWT token
 * @returns {WebSocketClient}
 */
export const connectOrderTrackingWebSocket = (orderId, token) => {
  const orderWs = new WebSocketClient()
  orderWs.connect(`/ws/orders/${orderId}`, token)
  return orderWs
}

/**
 * Disconnect all WebSockets
 */
export const disconnectAllWebSockets = () => {
  mainWebSocket.disconnect()
  notificationsWebSocket.disconnect()
}

export default WebSocketClient
