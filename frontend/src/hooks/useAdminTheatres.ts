import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'
import { Theatre, Screen, SeatTemplate } from '@/types/theatre'

interface CreateTheatreRequest {
  name: string
  cityId: number
  address: string
}

interface UpdateTheatreRequest extends CreateTheatreRequest {
  id: number
  isActive: boolean
}

interface CreateScreenRequest {
  theatreId: number
  name: string
  seatTemplateId: number
}

export const useCreateTheatre = () => {
  const qc = useQueryClient()
  return useMutation<Theatre, Error, CreateTheatreRequest>({
    mutationFn: async (data) => {
      const res = await api.post<{ theatre: Theatre }>('/theatres', data)
      return res.data.theatre
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['theatres'] })
    },
  })
}

export const useUpdateTheatre = () => {
  const qc = useQueryClient()
  return useMutation<Theatre, Error, UpdateTheatreRequest>({
    mutationFn: async ({ id, ...data }) => {
      const res = await api.put<{ theatre: Theatre }>(`/theatres/${id}`, data)
      return res.data.theatre
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['theatres'] })
    },
  })
}

export const useCreateScreen = () => {
  const qc = useQueryClient()
  return useMutation<Screen, Error, CreateScreenRequest>({
    mutationFn: async ({ theatreId, ...data }) => {
      const res = await api.post<{ screen: Screen }>(`/theatres/${theatreId}/screens`, data)
      return res.data.screen
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: ['screens', vars.theatreId] })
    },
  })
}

export const useSeatTemplates = () =>
  useQuery<SeatTemplate[]>({
    queryKey: ['seatTemplates'],
    queryFn: async () => {
      const res = await api.get<{ templates: SeatTemplate[] }>('/seat-templates')
      return res.data.templates
    },
  })

interface CreateSeatTemplateRequest {
  name: string
  layoutConfig: string
}

export const useCreateSeatTemplate = () => {
  const qc = useQueryClient()
  return useMutation<SeatTemplate, Error, CreateSeatTemplateRequest>({
    mutationFn: async (data) => {
      const res = await api.post<{ template: SeatTemplate }>('/seat-templates', data)
      return res.data.template
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['seatTemplates'] })
    },
  })
}
