export interface Language {
  id: number
  name: string
  code: string
}

export interface Genre {
  id: number
  name: string
}

export interface MovieImage {
  id: number
  url: string
  imageType: 'POSTER' | 'BANNER' | 'THUMBNAIL' | 'STILL'
  displayOrder: number
}

export interface Movie {
  id: number
  title: string
  description: string
  durationMinutes: number
  releaseDate: string
  rating: number
  languages: Language[]
  images: MovieImage[]
  genres: Genre[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface MovieFilters {
  cityId?: number
  languageId?: number
  genreId?: number
  page?: number
  pageSize?: number
}

export interface PaginatedMovies {
  movies: Movie[]
  totalCount: number
  page: number
  pageSize: number
}
