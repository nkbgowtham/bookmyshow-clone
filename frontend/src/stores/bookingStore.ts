import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface SelectedMovie {
  id: number
  title: string
  posterUrl: string
  durationMinutes: number
}

interface SelectedShowtime {
  id: number
  startTime: string
  endTime: string
  theatreName: string
  screenName: string
  basePrice: number
}

export interface SelectedSeat {
  id: number
  rowLabel: string
  seatNumber: number
  seatType: string
  price: number
}

interface BookingStore {
  selectedMovie: SelectedMovie | null
  selectedShowtime: SelectedShowtime | null
  selectedSeats: SelectedSeat[]
  lockExpiresAt: string | null
  bookingId: number | null
  bookingRef: string | null
  setMovie: (movie: SelectedMovie) => void
  setShowtime: (showtime: SelectedShowtime) => void
  setSeats: (seats: SelectedSeat[]) => void
  setLockExpiry: (expiresAt: string) => void
  setBookingResult: (bookingId: number, bookingRef: string) => void
  clearBooking: () => void
}

export const useBookingStore = create<BookingStore>()(
  persist(
    (set) => ({
      selectedMovie: null,
      selectedShowtime: null,
      selectedSeats: [],
      lockExpiresAt: null,
      bookingId: null,
      bookingRef: null,
      setMovie: (movie) => set({ selectedMovie: movie }),
      setShowtime: (showtime) => set({ selectedShowtime: showtime }),
      setSeats: (seats) => set({ selectedSeats: seats }),
      setLockExpiry: (expiresAt) => set({ lockExpiresAt: expiresAt }),
      setBookingResult: (bookingId, bookingRef) => set({ bookingId, bookingRef }),
      clearBooking: () =>
        set({
          selectedMovie: null,
          selectedShowtime: null,
          selectedSeats: [],
          lockExpiresAt: null,
          bookingId: null,
          bookingRef: null,
        }),
    }),
    {
      name: 'booking-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
)

// Derived selector
export const selectTotalAmount = (state: BookingStore) =>
  state.selectedSeats.reduce((sum, s) => sum + s.price, 0)
