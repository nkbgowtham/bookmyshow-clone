export type SeatStatus = 'AVAILABLE' | 'LOCKED' | 'BOOKED'

export interface SeatType {
  id: number
  name: 'REGULAR' | 'PREMIUM' | 'RECLINER'
  priceMultiplier: number
}

export interface SeatInfo {
  id: number
  rowLabel: string
  seatNumber: number
  seatType: SeatType
  status: SeatStatus
  price: number
}

export interface SeatRow {
  rowLabel: string
  seats: SeatInfo[]
}

export interface SeatMapResponse {
  showtimeId: number
  screenName: string
  rows: SeatRow[]
}
