import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'
import { useBookingStore } from '@/stores/bookingStore'
import { Booking } from '@/types/booking'

interface CreateBookingRequest {
  showtime_id: number
  seatIds: number[]
}

export const useCreateBooking = () => {
  const qc = useQueryClient()
  return useMutation<Booking, Error, CreateBookingRequest>({
    mutationFn: async (data) => {
      const res = await api.post<{ booking: Booking }>('/bookings', data)
      return res.data.booking
    },
    onSuccess: (data) => {
      useBookingStore.getState().setBookingResult(data.id, data.bookingRef)
      void qc.invalidateQueries({ queryKey: ['bookings'] })
    },
  })
}

export const useBooking = (id: number) =>
  useQuery<Booking>({
    queryKey: ['booking', id],
    queryFn: async () => {
      const res = await api.get<{ booking: Booking }>(`/bookings/${id}`)
      return res.data.booking
    },
    enabled: !!id,
  })

export const useUserBookings = (page = 1, pageSize = 10) =>
  useQuery<{ bookings: Booking[]; totalCount: number }>({
    queryKey: ['bookings', page],
    queryFn: async () => {
      const res = await api.get<{ bookings: Booking[]; totalCount: number }>('/bookings', {
        params: { page, pageSize: pageSize },
      })
      return res.data
    },
  })

export const useCancelBooking = () => {
  const qc = useQueryClient()
  return useMutation<Booking, Error, number>({
    mutationFn: async (id) => {
      const res = await api.post<{ booking: Booking }>(`/bookings/${id}/cancel`)
      return res.data.booking
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['bookings'] })
    },
  })
}
