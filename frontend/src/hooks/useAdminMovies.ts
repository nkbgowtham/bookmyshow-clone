import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'
import { Movie } from '@/types/movie'

interface CreateMovieRequest {
  title: string
  description: string
  durationMinutes: number
  releaseDate: string
  rating: number
  languageIds: number[]
  genreIds: number[]
}

interface UpdateMovieRequest extends CreateMovieRequest {
  id: number
}

export const useCreateMovie = () => {
  const qc = useQueryClient()
  return useMutation<Movie, Error, CreateMovieRequest>({
    mutationFn: async (data) => {
      const res = await api.post<{ movie: Movie }>('/movies', data)
      return res.data.movie
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['movies'] })
    },
  })
}

export const useUpdateMovie = () => {
  const qc = useQueryClient()
  return useMutation<Movie, Error, UpdateMovieRequest>({
    mutationFn: async ({ id, ...data }) => {
      const res = await api.put<{ movie: Movie }>(`/movies/${id}`, data)
      return res.data.movie
    },
    onSuccess: (data) => {
      void qc.invalidateQueries({ queryKey: ['movies'] })
      void qc.invalidateQueries({ queryKey: ['movie', data.id] })
    },
  })
}

export const useDeleteMovie = () => {
  const qc = useQueryClient()
  return useMutation<void, Error, number>({
    mutationFn: async (id) => {
      await api.delete(`/movies/${id}`)
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['movies'] })
    },
  })
}
