import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'
import { Showtime } from '@/types/showtime'

interface CreateShowtimeRequest {
  movieId: number
  screenId: number
  languageId: number
  startTime: string
  basePrice: number
}

interface UpdateShowtimeRequest {
  id: number
  startTime: string
  basePrice: number
  isActive: boolean
}

export const useCreateShowtime = () => {
  const qc = useQueryClient()
  return useMutation<Showtime, Error, CreateShowtimeRequest>({
    mutationFn: async (data) => {
      const res = await api.post<{ showtime: Showtime }>('/showtimes', data)
      return res.data.showtime
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['showtimes'] })
    },
  })
}

export const useUpdateShowtime = () => {
  const qc = useQueryClient()
  return useMutation<Showtime, Error, UpdateShowtimeRequest>({
    mutationFn: async ({ id, ...data }) => {
      const res = await api.put<{ showtime: Showtime }>(`/showtimes/${id}`, data)
      return res.data.showtime
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['showtimes'] })
    },
  })
}
