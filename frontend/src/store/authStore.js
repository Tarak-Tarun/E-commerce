import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      role: null,
      isAuthenticated: false,
      isInitialized: false,

      setAuth: (user, token, refreshToken, role) => {
        const safeUser = user ?? null
        const safeRole = role ?? safeUser?.role ?? null
        const isAuthenticated = !!(token && safeUser)

        set({
          user: safeUser,
          token: token ?? null,
          refreshToken: refreshToken ?? null,
          role: safeRole,
          isAuthenticated,
          isInitialized: true,
        })
      },

      setToken: (token) => set({ token }),

      setUser: (user) => set({ user }),

      logout: () =>
        set({
          user: null,
          token: null,
          refreshToken: null,
          role: null,
          isAuthenticated: false,
          isInitialized: true,
        }),
        
      setInitialized: (val) => set({ isInitialized: val }),
    }),
    {
      name: 'auth-store',
      onRehydrateStorage: () => (state) => {
        state.setInitialized(true)
      },
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        user: state.user,
        role: state.role,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
