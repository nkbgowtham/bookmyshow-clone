export interface BookingShowtime {
  id: number
  movieTitle: string
  screenName: string
  theatreName: string
  startTime: string
  endTime: string
}

export interface BookingSeat {
  seatId: number
  rowLabel: string
  seatNumber: number
  seatType: string
  price: number
}

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED'

export interface Booking {
  id: number
  userId: number
  showtime: BookingShowtime
  seats: BookingSeat[]
  totalAmount: number
  status: BookingStatus
  bookingRef: string
  createdAt: string
}
