import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/axios'
import { useBookingStore } from '@/stores/bookingStore'
import { SeatMapResponse, SeatInfo, SeatStatus } from '@/types/seat'

// grpc-gateway returns proto enum names like "SEAT_STATUS_AVAILABLE" — strip the prefix
const normalizeStatus = (s: string): SeatStatus => {
  if (s === 'SEAT_STATUS_AVAILABLE' || s === 'AVAILABLE') return 'AVAILABLE'
  if (s === 'SEAT_STATUS_LOCKED'    || s === 'LOCKED')    return 'LOCKED'
  return 'BOOKED'
}

export const useSeatMap = (showtimeId: number) =>
  useQuery<SeatMapResponse>({
    queryKey: ['seatMap', showtimeId],
    queryFn: async () => {
      const res = await api.get<SeatMapResponse>(`/showtimes/${showtimeId}/seats`)
      const data = res.data
      data.rows = data.rows.map((row) => ({
        ...row,
        seats: row.seats.map((seat) => ({ ...seat, status: normalizeStatus(seat.status as string) })),
      }))
      return data
    },
    enabled: !!showtimeId,
  })

interface LockSeatsRequest {
  showtimeId: number
  seatIds: number[]
}

interface LockSeatsResponse {
  lockId: string
  expiresAt: string
  lockedSeats: SeatInfo[]
}

export const useLockSeats = () => {
  const qc = useQueryClient()
  return useMutation<LockSeatsResponse, Error, LockSeatsRequest>({
    mutationFn: async (data) => {
      const res = await api.post<LockSeatsResponse>('/seats/lock', data)
      return res.data
    },
    onSuccess: (data, variables) => {
      useBookingStore.getState().setLockExpiry(data.expiresAt)
      void qc.invalidateQueries({ queryKey: ['seatMap', variables.showtimeId] })
    },
  })
}

interface UnlockSeatsRequest {
  showtimeId: number
  seatIds: number[]
}

export const useUnlockSeats = () => {
  const qc = useQueryClient()
  return useMutation<void, Error, UnlockSeatsRequest>({
    mutationFn: async (data) => {
      await api.post('/seats/unlock', data)
    },
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: ['seatMap', variables.showtimeId] })
    },
  })
}
