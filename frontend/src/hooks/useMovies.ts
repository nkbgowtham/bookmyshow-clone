import { useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'
import { MovieFilters, PaginatedMovies, Movie } from '@/types/movie'

export const useMovies = (filters: MovieFilters = {}) =>
  useQuery<PaginatedMovies>({
    queryKey: ['movies', filters],
    queryFn: async () => {
      const params: Record<string, string | number> = {}
      if (filters.cityId !== undefined) params.cityId = filters.cityId
      if (filters.languageId !== undefined) params.languageId = filters.languageId
      if (filters.genreId !== undefined) params.genreId = filters.genreId
      if (filters.page !== undefined) params.page = filters.page
      if (filters.pageSize !== undefined) params.pageSize = filters.pageSize
      const res = await api.get<PaginatedMovies>('/movies', { params })
      return res.data
    },
  })

export const useMovie = (id: number) =>
  useQuery<Movie>({
    queryKey: ['movie', id],
    queryFn: async () => {
      const res = await api.get<{ movie: Movie }>(`/movies/${id}`)
      return res.data.movie
    },
    enabled: !!id,
  })

export const useSearchMovies = (query: string) =>
  useQuery<Movie[]>({
    queryKey: ['movies', 'search', query],
    queryFn: async () => {
      const res = await api.get<{ movies: Movie[]; totalCount: number }>('/movies/search', {
        params: { query },
      })
      return res.data.movies
    },
    enabled: query.length >= 2,
  })
