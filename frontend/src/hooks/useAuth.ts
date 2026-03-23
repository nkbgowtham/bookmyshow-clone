import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { LoginRequest, RegisterRequest, AuthResponse } from '@/types/auth'
import api from '@/lib/axios'

export const useLogin = () =>
  useMutation<AuthResponse, Error, LoginRequest>({
    mutationFn: async (data: LoginRequest) => {
      const res = await api.post<AuthResponse>('/auth/login', data)
      return res.data
    },
    onSuccess: (data) => {
      useAuthStore.getState().setAuth(data.user, data.accessToken, data.refreshToken)
    },
  })

export const useRegister = () =>
  useMutation<AuthResponse, Error, RegisterRequest>({
    mutationFn: async (data: RegisterRequest) => {
      await api.post<{ user: AuthResponse['user'] }>('/auth/register', data)
      // Register returns only user; auto-login to obtain tokens
      const loginRes = await api.post<AuthResponse>('/auth/login', {
        email: data.email,
        password: data.password,
      })
      return loginRes.data
    },
    onSuccess: (data) => {
      useAuthStore.getState().setAuth(data.user, data.accessToken, data.refreshToken)
    },
  })

export const useLogout = () =>
  useMutation<void, Error, void>({
    mutationFn: async () => {
      await api.post('/auth/logout')
    },
    onSuccess: () => {
      useAuthStore.getState().clearAuth()
    },
    onError: () => {
      // Clear auth even if the server call fails
      useAuthStore.getState().clearAuth()
    },
  })
