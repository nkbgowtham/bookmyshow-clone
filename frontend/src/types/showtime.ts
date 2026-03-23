import { Language, MovieImage } from './movie'

export interface ShowtimeMovie {
  id: number
  title: string
  durationMinutes: number
  rating: number
  images: MovieImage[]
}

export interface ShowtimeScreen {
  id: number
  name: string
  theatreId: number
}

export interface ShowtimeTheatre {
  id: number
  name: string
}

export interface Showtime {
  id: number
  movie: ShowtimeMovie
  screen: ShowtimeScreen
  theatre: ShowtimeTheatre
  language: Language
  startTime: string
  endTime: string
  basePrice: number
  isActive: boolean
  createdAt?: string
}
