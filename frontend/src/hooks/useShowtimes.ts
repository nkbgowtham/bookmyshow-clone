import { useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'
import { Showtime } from '@/types/showtime'

interface ShowtimeFilters {
  movieId?: number
  cityId?: number
  languageId?: number
  date?: string
  theatreId?: number
  page?: number
  pageSize?: number
}

export const useShowtimes = (filters: ShowtimeFilters = {}) =>
  useQuery<Showtime[]>({
    queryKey: ['showtimes', filters],
    queryFn: async () => {
      const params: Record<string, string | number> = {}
      if (filters.movieId !== undefined) params.movie_id = filters.movieId
      if (filters.cityId !== undefined) params.city_id = filters.cityId
      if (filters.languageId !== undefined) params.language_id = filters.languageId
      if (filters.date !== undefined) params.date = filters.date
      if (filters.theatreId !== undefined) params.theatre_id = filters.theatreId
      if (filters.page !== undefined) params.page = filters.page
      if (filters.pageSize !== undefined) params.page_size = filters.pageSize
      const res = await api.get<{ showtimes: Showtime[]; totalCount: number }>('/showtimes', { params })
      return res.data.showtimes
    },
  })

export const useShowtime = (id: number) =>
  useQuery<Showtime>({
    queryKey: ['showtime', id],
    queryFn: async () => {
      const res = await api.get<{ showtime: Showtime }>(`/showtimes/${id}`)
      return res.data.showtime
    },
    enabled: !!id,
  })
