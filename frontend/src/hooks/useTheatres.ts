import { useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'
import { Theatre, Screen } from '@/types/theatre'

export const useTheatres = (cityId?: number) =>
  useQuery<Theatre[]>({
    queryKey: ['theatres', cityId],
    queryFn: async () => {
      const params: Record<string, number> = {}
      if (cityId !== undefined) params.cityId = cityId
      const res = await api.get<{ theatres: Theatre[]; totalCount: number }>('/theatres', { params })
      return res.data.theatres
    },
  })

export const useTheatre = (id: number) =>
  useQuery<Theatre>({
    queryKey: ['theatre', id],
    queryFn: async () => {
      const res = await api.get<{ theatre: Theatre }>(`/theatres/${id}`)
      return res.data.theatre
    },
    enabled: !!id,
  })

export const useScreens = (theatreId: number) =>
  useQuery<Screen[]>({
    queryKey: ['screens', theatreId],
    queryFn: async () => {
      const res = await api.get<{ screens: Screen[] }>(`/theatres/${theatreId}/screens`)
      return res.data.screens
    },
    enabled: !!theatreId,
  })
