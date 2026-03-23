export interface City {
  id: number
  name: string
  state: string
}

export interface SeatTemplate {
  id: number
  name: string
  totalSeats: number
  layoutConfig: string
}

export interface Screen {
  id: number
  theatreId: number
  name: string
  seatTemplateId: number
  totalSeats: number
  createdAt?: string
}

export interface Theatre {
  id: number
  name: string
  city: City
  address: string
  isActive: boolean
  screens?: Screen[]
  createdAt?: string
}
