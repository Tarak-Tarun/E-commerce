import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      discount: null,

      addItem: (product, quantity = 1) =>
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.product_id === product.id
          )

          let newItems
          if (existingItem) {
            newItems = state.items.map((item) =>
              item.product_id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          } else {
            newItems = [
              ...state.items,
              {
                product_id: product.id,
                name: product.name,
                price: product.price,
                image_url: product.image_url,
                quantity,
              },
            ]
          }

          const newTotal = newItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          )

          return { items: newItems, total: newTotal }
        }),

      updateItemQuantity: (productId, quantity) =>
        set((state) => {
          const newItems = state.items.map((item) =>
            item.product_id === productId
              ? { ...item, quantity: Math.max(1, quantity) }
              : item
          )

          const newTotal = newItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          )

          return { items: newItems, total: newTotal }
        }),

      removeItem: (productId) =>
        set((state) => {
          const newItems = state.items.filter(
            (item) => item.product_id !== productId
          )

          const newTotal = newItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          )

          return { items: newItems, total: newTotal }
        }),

      clearCart: () => set({ items: [], total: 0, discount: null }),

      applyDiscount: (discount) =>
        set({ discount }),

      getTotalWithDiscount: () => {
        const state = get()
        if (state.discount) {
          const discountAmount =
            state.total * (state.discount.discount_percent / 100)
          return state.total - discountAmount
        }
        return state.total
      },

      getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: 'cart-store',
    }
  )
)
