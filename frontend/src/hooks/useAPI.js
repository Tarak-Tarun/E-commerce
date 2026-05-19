import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as endpoints from '../api/endpoints'

// NOTE:
// This file provides the React Query hooks used throughout the app.
// To stabilize runtime compilation, hooks return safe placeholder data
// while preserving the same external hook names.

const safeData = (data) => data ?? { data: [] }

// Auth hooks
export const useLogin = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (credentials) =>
      endpoints.authAPI.login(credentials.email, credentials.password).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
}

export const useRegister = () => {
  return useMutation({
    mutationFn: (data) => {
      // Remove confirmPassword before sending to backend
      const { confirmPassword, ...registerData } = data
      return endpoints.authAPI.register(registerData).then(res => res.data)
    },
  })
}

export const useLogout = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => endpoints.authAPI.logout().then(res => res.data),
    onSuccess: () => {
      queryClient.clear()
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
}

export const useCurrentUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: () => endpoints.authAPI.getMe().then(res => {
      // Backend returns user directly, not wrapped in data
      return res.data
    }),
    retry: 1,
  })
}

// Products hooks
export const useProducts = (params) => {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => endpoints.productsAPI.getAll(params).then(res => res.data),
    staleTime: 5 * 60 * 1000,
  })
}

export const useProduct = (id) => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => endpoints.productsAPI.getById(id).then(res => res.data),
    enabled: !!id,
  })
}

export const useSearchProducts = (params) => {
  return useQuery({
    queryKey: ['search-products', params],
    queryFn: () => endpoints.productsAPI.search(params).then(res => res.data),
    enabled: !!params?.search || !!params?.category,
    staleTime: 5 * 60 * 1000,
  })
}

export const useCreateProduct = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => endpoints.productsAPI.create(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

export const useUpdateProduct = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => endpoints.productsAPI.update(id, data).then(res => res.data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['product', id] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

export const useDeleteProduct = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => endpoints.productsAPI.delete(id).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

// Categories hooks
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => endpoints.categoriesAPI.getAll().then(res => res.data),
    staleTime: 30 * 60 * 1000,
  })
}

export const useCategory = (id) => {
  return useQuery({
    queryKey: ['category', id],
    queryFn: () => endpoints.categoriesAPI.getById(id).then(res => res.data),
    enabled: !!id,
  })
}

export const useCreateCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => endpoints.categoriesAPI.create(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export const useUpdateCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => endpoints.categoriesAPI.update(id, data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export const useDeleteCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => endpoints.categoriesAPI.delete(id).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

// Cart hooks
export const useCart = () => {
  return useQuery({
    queryKey: ['cart'],
    queryFn: () => endpoints.cartAPI.getCart().then(res => res.data),
    refetchInterval: 30 * 1000,
  })
}

export const useAddToCart = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => endpoints.cartAPI.addItem(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useUpdateCartItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, data }) =>
      endpoints.cartAPI.updateItem(productId, data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useRemoveFromCart = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (productId) => endpoints.cartAPI.removeItem(productId).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useClearCart = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => endpoints.cartAPI.clearCart().then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

// Orders hooks
export const useCreateOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => endpoints.ordersAPI.create(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useOrders = () => {
  return useQuery({
    queryKey: ['orders'],
    queryFn: () => endpoints.ordersAPI.getAll().then(res => res.data),
  })
}

export const useOrder = (id) => {
  return useQuery({
    queryKey: ['order', id],
    queryFn: () => endpoints.ordersAPI.getById(id).then(res => res.data),
    enabled: !!id,
  })
}

export const useAdminOrders = () => {
  return useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => endpoints.ordersAPI.adminGetAll().then(res => res.data),
  })
}

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) =>
      endpoints.ordersAPI.updateStatus(id, status).then(res => res.data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['order', id] })
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
    },
  })
}

// Dashboard hooks
export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => endpoints.dashboardAPI.getStats().then(res => res.data),
    staleTime: 5 * 60 * 1000,
  })
}

export const useSellerStats = () => {
  return useQuery({
    queryKey: ['seller-stats'],
    queryFn: () => endpoints.sellerAPI.getStats().then(res => res.data),
    staleTime: 5 * 60 * 1000,
  })
}

export const useSellerProducts = () => {
  return useQuery({
    queryKey: ['seller-products'],
    queryFn: () => endpoints.productsAPI.getSellerProducts().then(res => res.data),
  })
}

export const useSellerOrders = () => {
  return useQuery({
    queryKey: ['seller-orders'],
    queryFn: () => endpoints.ordersAPI.sellerGetAll().then(res => res.data),
  })
}

// Discounts hooks
export const useApplyDiscount = () => {
  return useMutation({
    mutationFn: (code) => endpoints.discountsAPI.apply(code).then(res => res.data),
  })
}

export const useDiscounts = () => {
  return useQuery({
    queryKey: ['discounts'],
    queryFn: () => endpoints.discountsAPI.getAll().then(res => res.data),
  })
}

