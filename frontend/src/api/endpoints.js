import apiClient from './client'

// Auth endpoints
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  refresh: (refreshToken) => apiClient.post('/auth/refresh', { refresh_token: refreshToken }),
  logout: () => apiClient.post('/auth/logout'),
  getMe: () => apiClient.get('/auth/me'),
}

// Users endpoints
export const usersAPI = {
  getProfile: () => apiClient.get('/users/profile'),
  updateProfile: (data) => apiClient.put('/users/profile', data),
  getAddresses: () => apiClient.get('/users/address'),
  addAddress: (data) => apiClient.post('/users/address', data),
  updateAddress: (id, data) => apiClient.put(`/users/address/${id}`, data),
  deleteAddress: (id) => apiClient.delete(`/users/address/${id}`),
}

// Categories endpoints
export const categoriesAPI = {
  getAll: () => apiClient.get('/categories'),
  getById: (id) => apiClient.get(`/categories/${id}`),
  create: (data) => apiClient.post('/categories', data),
  update: (id, data) => apiClient.put(`/categories/${id}`, data),
  delete: (id) => apiClient.delete(`/categories/${id}`),
}

// Products endpoints
export const productsAPI = {
  getAll: (params) => apiClient.get('/products', { params }),
  getById: (id) => apiClient.get(`/products/${id}`),
  search: (params) => apiClient.get('/products/search', { params }),
  create: (data) => apiClient.post('/products', data),
  update: (id, data) => apiClient.put(`/products/${id}`, data),
  delete: (id) => apiClient.delete(`/products/${id}`),
  disable: (id) => apiClient.patch(`/products/${id}/disable`),
  enable: (id) => apiClient.patch(`/products/${id}/enable`),
  getSellerProducts: () => apiClient.get('/seller/products'),
}

// Cart endpoints
export const cartAPI = {
  getCart: () => apiClient.get('/cart'),
  addItem: (data) => apiClient.post('/cart/add', data),
  updateItem: (productId, data) => apiClient.put(`/cart/item/${productId}`, data),
  removeItem: (productId) => apiClient.delete(`/cart/item/${productId}`),
  clearCart: () => apiClient.delete('/cart/clear'),
}

// Discounts endpoints
export const discountsAPI = {
  apply: (code) => apiClient.post('/discounts/apply', { code }),
  getAll: () => apiClient.get('/admin/discounts'),
  create: (data) => apiClient.post('/admin/discounts', data),
  update: (id, data) => apiClient.put(`/admin/discounts/${id}`, data),
  delete: (id) => apiClient.delete(`/admin/discounts/${id}`),
}

// Orders endpoints
export const ordersAPI = {
  create: (data) => apiClient.post('/orders/', data),
  getAll: () => apiClient.get('/orders/'),
  getById: (id) => apiClient.get(`/orders/${id}`),
  adminGetAll: () => apiClient.get('/admin/orders'),
  updateStatus: (id, status) => apiClient.patch(`/admin/orders/${id}/status`, { status }),
  sellerGetAll: () => apiClient.get('/seller/orders'),
}

// Dashboard endpoints
export const dashboardAPI = {
  getStats: () => apiClient.get('/admin/dashboard/stats'),
}

// Seller endpoints
export const sellerAPI = {
  getStats: () => apiClient.get('/seller/stats'),
}

// Health check
export const healthAPI = {
  check: () => apiClient.get('/health'),
}
