import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from '@/types/auth'

interface AuthStore {
  user: User | null
  // Tokens are in-memory only — NOT persisted to localStorage/sessionStorage (security requirement)
  accessToken: string | null
  refreshToken: string | null
  // Derived: true when user is non-null (as per design spec)
  isAuthenticated: boolean
  setAuth: (user: User, accessToken: string, refreshToken: string) => void
  clearAuth: () => void
  setTokens: (accessToken: string, refreshToken: string) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      setAuth: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true }),
      clearAuth: () =>
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),
      setTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken }),
    }),
    {
      name: 'auth-storage',
      // Only persist user profile — tokens remain in memory only (not in localStorage)
      partialize: (state) => ({ user: state.user }),
      // Rehydrate: restore isAuthenticated from persisted user
      merge: (persisted, current) => {
        const p = persisted as Partial<AuthStore>
        const restoredUser = p.user ?? null
        return {
          ...current,
          user: restoredUser,
          isAuthenticated: restoredUser !== null,
        }
      },
    }
  )
)
