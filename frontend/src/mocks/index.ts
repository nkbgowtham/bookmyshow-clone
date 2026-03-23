import { Movie, Language, Genre } from '@/types/movie'
import { Theatre, City, Screen, SeatTemplate } from '@/types/theatre'
import { Showtime } from '@/types/showtime'
import { SeatMapResponse } from '@/types/seat'
import { Booking } from '@/types/booking'
import { Payment } from '@/types/payment'

export const mockLanguages: Language[] = [
  { id: 1, name: 'English', code: 'en' },
  { id: 2, name: 'Hindi', code: 'hi' },
  { id: 3, name: 'Tamil', code: 'ta' },
  { id: 4, name: 'Telugu', code: 'te' },
]

export const mockGenres: Genre[] = [
  { id: 1, name: 'Action' },
  { id: 2, name: 'Drama' },
  { id: 3, name: 'Comedy' },
  { id: 4, name: 'Thriller' },
  { id: 5, name: 'Sci-Fi' },
  { id: 6, name: 'Horror' },
]

export const mockCities: City[] = [
  { id: 1, name: 'Mumbai', state: 'Maharashtra' },
  { id: 2, name: 'Delhi', state: 'Delhi' },
  { id: 3, name: 'Bangalore', state: 'Karnataka' },
]

export const mockMovies: Movie[] = [
  {
    id: 1,
    title: 'Inception',
    description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    durationMinutes: 148,
    releaseDate: '2024-01-15',
    rating: 8.8,
    languages: [mockLanguages[0], mockLanguages[1]],
    images: [
      { id: 1, url: 'https://placehold.co/400x600/1a1a2e/e5271c?text=Inception', imageType: 'POSTER', displayOrder: 1 },
      { id: 2, url: 'https://placehold.co/1200x400/1a1a2e/ffffff?text=Inception+Banner', imageType: 'BANNER', displayOrder: 1 },
      { id: 3, url: 'https://placehold.co/300x200/1a1a2e/ffffff?text=Still+1', imageType: 'STILL', displayOrder: 1 },
      { id: 4, url: 'https://placehold.co/300x200/2a2a3e/ffffff?text=Still+2', imageType: 'STILL', displayOrder: 2 },
    ],
    genres: [mockGenres[4], mockGenres[3]],
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 2,
    title: 'The Dark Knight',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    durationMinutes: 152,
    releaseDate: '2024-02-10',
    rating: 9.0,
    languages: [mockLanguages[0]],
    images: [
      { id: 5, url: 'https://placehold.co/400x600/0d0d1a/f5c518?text=Dark+Knight', imageType: 'POSTER', displayOrder: 1 },
      { id: 6, url: 'https://placehold.co/1200x400/0d0d1a/f5c518?text=Dark+Knight+Banner', imageType: 'BANNER', displayOrder: 1 },
      { id: 7, url: 'https://placehold.co/300x200/0d0d1a/f5c518?text=Still+1', imageType: 'STILL', displayOrder: 1 },
    ],
    genres: [mockGenres[0], mockGenres[3]],
    isActive: true,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 3,
    title: 'Interstellar',
    description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    durationMinutes: 169,
    releaseDate: '2024-03-05',
    rating: 8.6,
    languages: [mockLanguages[0], mockLanguages[1], mockLanguages[2]],
    images: [
      { id: 8, url: 'https://placehold.co/400x600/0a0a1e/4fc3f7?text=Interstellar', imageType: 'POSTER', displayOrder: 1 },
      { id: 9, url: 'https://placehold.co/1200x400/0a0a1e/4fc3f7?text=Interstellar+Banner', imageType: 'BANNER', displayOrder: 1 },
    ],
    genres: [mockGenres[4], mockGenres[1]],
    isActive: true,
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
  },
  {
    id: 4,
    title: 'Pushpa 2',
    description: 'Pushpa Raj expands his red sandalwood smuggling empire while facing threats from an ambitious cop.',
    durationMinutes: 175,
    releaseDate: '2024-04-12',
    rating: 8.3,
    languages: [mockLanguages[3], mockLanguages[1], mockLanguages[2]],
    images: [
      { id: 10, url: 'https://placehold.co/400x600/8b0000/ffd700?text=Pushpa+2', imageType: 'POSTER', displayOrder: 1 },
      { id: 11, url: 'https://placehold.co/1200x400/8b0000/ffd700?text=Pushpa+2+Banner', imageType: 'BANNER', displayOrder: 1 },
    ],
    genres: [mockGenres[0], mockGenres[1]],
    isActive: true,
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z',
  },
  {
    id: 5,
    title: 'Stree 2',
    description: 'The residents of Chanderi face a new supernatural terror and must rely on the enigmatic Stree for salvation.',
    durationMinutes: 140,
    releaseDate: '2024-05-20',
    rating: 8.0,
    languages: [mockLanguages[1]],
    images: [
      { id: 12, url: 'https://placehold.co/400x600/2d2d2d/ff6b6b?text=Stree+2', imageType: 'POSTER', displayOrder: 1 },
      { id: 13, url: 'https://placehold.co/1200x400/2d2d2d/ff6b6b?text=Stree+2+Banner', imageType: 'BANNER', displayOrder: 1 },
    ],
    genres: [mockGenres[5], mockGenres[2]],
    isActive: true,
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-05T00:00:00Z',
  },
  {
    id: 6,
    title: 'Kalki 2898 AD',
    description: 'Set in the dystopian future, a warrior rises to protect humanity in a world on the brink of collapse.',
    durationMinutes: 181,
    releaseDate: '2024-06-15',
    rating: 7.8,
    languages: [mockLanguages[3], mockLanguages[2], mockLanguages[1], mockLanguages[0]],
    images: [
      { id: 14, url: 'https://placehold.co/400x600/1c1c3a/e040fb?text=Kalki', imageType: 'POSTER', displayOrder: 1 },
      { id: 15, url: 'https://placehold.co/1200x400/1c1c3a/e040fb?text=Kalki+2898+Banner', imageType: 'BANNER', displayOrder: 1 },
    ],
    genres: [mockGenres[4], mockGenres[0]],
    isActive: true,
    createdAt: '2024-01-06T00:00:00Z',
    updatedAt: '2024-01-06T00:00:00Z',
  },
]

export const mockSeatTemplates: SeatTemplate[] = [
  {
    id: 1,
    name: 'Standard 200',
    totalSeats: 200,
    layoutConfig: JSON.stringify({
      rows: [
        { label: 'A', count: 20, type: 'REGULAR' },
        { label: 'B', count: 20, type: 'REGULAR' },
        { label: 'C', count: 20, type: 'REGULAR' },
        { label: 'D', count: 20, type: 'REGULAR' },
        { label: 'E', count: 20, type: 'REGULAR' },
        { label: 'F', count: 20, type: 'PREMIUM' },
        { label: 'G', count: 20, type: 'PREMIUM' },
        { label: 'H', count: 20, type: 'PREMIUM' },
        { label: 'I', count: 20, type: 'RECLINER' },
        { label: 'J', count: 20, type: 'RECLINER' },
      ]
    }),
  },
  {
    id: 2,
    name: 'Premium 150',
    totalSeats: 150,
    layoutConfig: JSON.stringify({
      rows: [
        { label: 'A', count: 15, type: 'REGULAR' },
        { label: 'B', count: 15, type: 'REGULAR' },
        { label: 'C', count: 15, type: 'REGULAR' },
        { label: 'D', count: 15, type: 'PREMIUM' },
        { label: 'E', count: 15, type: 'PREMIUM' },
        { label: 'F', count: 15, type: 'RECLINER' },
        { label: 'G', count: 15, type: 'RECLINER' },
        { label: 'H', count: 15, type: 'RECLINER' },
        { label: 'I', count: 15, type: 'RECLINER' },
        { label: 'J', count: 15, type: 'RECLINER' },
      ]
    }),
  },
]

export const mockScreens: Screen[] = [
  { id: 1, theatreId: 1, name: 'Screen 1', seatTemplateId: 1, totalSeats: 200 },
  { id: 2, theatreId: 1, name: 'Screen 2', seatTemplateId: 2, totalSeats: 150 },
  { id: 3, theatreId: 1, name: 'Screen 3', seatTemplateId: 1, totalSeats: 200 },
  { id: 4, theatreId: 2, name: 'Screen 1', seatTemplateId: 1, totalSeats: 200 },
  { id: 5, theatreId: 2, name: 'Screen 2', seatTemplateId: 2, totalSeats: 150 },
  { id: 6, theatreId: 3, name: 'Audi 1', seatTemplateId: 1, totalSeats: 200 },
  { id: 7, theatreId: 3, name: 'Audi 2', seatTemplateId: 2, totalSeats: 150 },
]

export const mockTheatres: Theatre[] = [
  {
    id: 1,
    name: 'PVR Cinemas - Juhu',
    city: mockCities[0],
    address: 'Juhu Tara Road, Juhu, Mumbai - 400049',
    isActive: true,
    screens: mockScreens.filter(s => s.theatreId === 1),
  },
  {
    id: 2,
    name: 'INOX - Nehru Place',
    city: mockCities[1],
    address: 'Outer Ring Road, Nehru Place, New Delhi - 110019',
    isActive: true,
    screens: mockScreens.filter(s => s.theatreId === 2),
  },
  {
    id: 3,
    name: 'Cinepolis - Koramangala',
    city: mockCities[2],
    address: '4th Block, Koramangala, Bangalore - 560034',
    isActive: true,
    screens: mockScreens.filter(s => s.theatreId === 3),
  },
]

const today = new Date()
const addDays = (d: Date, n: number) => {
  const nd = new Date(d)
  nd.setDate(nd.getDate() + n)
  return nd
}
const toISO = (d: Date) => d.toISOString()

export const mockShowtimes: Showtime[] = [
  {
    id: 1,
    movie: { id: 1, title: 'Inception', durationMinutes: 148, rating: 8.8, images: mockMovies[0].images },
    screen: { id: 1, name: 'Screen 1', theatreId: 1 },
    theatre: { id: 1, name: 'PVR Cinemas - Juhu' },
    language: mockLanguages[0],
    startTime: toISO(new Date(addDays(today, 0).setHours(10, 0, 0, 0))),
    endTime: toISO(new Date(addDays(today, 0).setHours(12, 30, 0, 0))),
    basePrice: 200,
    isActive: true,
  },
  {
    id: 2,
    movie: { id: 1, title: 'Inception', durationMinutes: 148, rating: 8.8, images: mockMovies[0].images },
    screen: { id: 2, name: 'Screen 2', theatreId: 1 },
    theatre: { id: 1, name: 'PVR Cinemas - Juhu' },
    language: mockLanguages[1],
    startTime: toISO(new Date(addDays(today, 0).setHours(14, 0, 0, 0))),
    endTime: toISO(new Date(addDays(today, 0).setHours(16, 30, 0, 0))),
    basePrice: 250,
    isActive: true,
  },
  {
    id: 3,
    movie: { id: 1, title: 'Inception', durationMinutes: 148, rating: 8.8, images: mockMovies[0].images },
    screen: { id: 4, name: 'Screen 1', theatreId: 2 },
    theatre: { id: 2, name: 'INOX - Nehru Place' },
    language: mockLanguages[0],
    startTime: toISO(new Date(addDays(today, 0).setHours(18, 0, 0, 0))),
    endTime: toISO(new Date(addDays(today, 0).setHours(20, 30, 0, 0))),
    basePrice: 220,
    isActive: true,
  },
  {
    id: 4,
    movie: { id: 2, title: 'The Dark Knight', durationMinutes: 152, rating: 9.0, images: mockMovies[1].images },
    screen: { id: 1, name: 'Screen 1', theatreId: 1 },
    theatre: { id: 1, name: 'PVR Cinemas - Juhu' },
    language: mockLanguages[0],
    startTime: toISO(new Date(addDays(today, 1).setHours(11, 0, 0, 0))),
    endTime: toISO(new Date(addDays(today, 1).setHours(13, 35, 0, 0))),
    basePrice: 250,
    isActive: true,
  },
  {
    id: 5,
    movie: { id: 3, title: 'Interstellar', durationMinutes: 169, rating: 8.6, images: mockMovies[2].images },
    screen: { id: 6, name: 'Audi 1', theatreId: 3 },
    theatre: { id: 3, name: 'Cinepolis - Koramangala' },
    language: mockLanguages[2],
    startTime: toISO(new Date(addDays(today, 0).setHours(9, 0, 0, 0))),
    endTime: toISO(new Date(addDays(today, 0).setHours(11, 50, 0, 0))),
    basePrice: 180,
    isActive: true,
  },
  {
    id: 6,
    movie: { id: 4, title: 'Pushpa 2', durationMinutes: 175, rating: 8.3, images: mockMovies[3].images },
    screen: { id: 5, name: 'Screen 2', theatreId: 2 },
    theatre: { id: 2, name: 'INOX - Nehru Place' },
    language: mockLanguages[3],
    startTime: toISO(new Date(addDays(today, 2).setHours(14, 30, 0, 0))),
    endTime: toISO(new Date(addDays(today, 2).setHours(17, 25, 0, 0))),
    basePrice: 300,
    isActive: true,
  },
  {
    id: 7,
    movie: { id: 5, title: 'Stree 2', durationMinutes: 140, rating: 8.0, images: mockMovies[4].images },
    screen: { id: 3, name: 'Screen 3', theatreId: 1 },
    theatre: { id: 1, name: 'PVR Cinemas - Juhu' },
    language: mockLanguages[1],
    startTime: toISO(new Date(addDays(today, 1).setHours(15, 0, 0, 0))),
    endTime: toISO(new Date(addDays(today, 1).setHours(17, 20, 0, 0))),
    basePrice: 200,
    isActive: true,
  },
  {
    id: 8,
    movie: { id: 6, title: 'Kalki 2898 AD', durationMinutes: 181, rating: 7.8, images: mockMovies[5].images },
    screen: { id: 7, name: 'Audi 2', theatreId: 3 },
    theatre: { id: 3, name: 'Cinepolis - Koramangala' },
    language: mockLanguages[3],
    startTime: toISO(new Date(addDays(today, 3).setHours(10, 0, 0, 0))),
    endTime: toISO(new Date(addDays(today, 3).setHours(13, 1, 0, 0))),
    basePrice: 350,
    isActive: true,
  },
  {
    id: 9,
    movie: { id: 2, title: 'The Dark Knight', durationMinutes: 152, rating: 9.0, images: mockMovies[1].images },
    screen: { id: 6, name: 'Audi 1', theatreId: 3 },
    theatre: { id: 3, name: 'Cinepolis - Koramangala' },
    language: mockLanguages[0],
    startTime: toISO(new Date(addDays(today, 2).setHours(19, 0, 0, 0))),
    endTime: toISO(new Date(addDays(today, 2).setHours(21, 35, 0, 0))),
    basePrice: 280,
    isActive: true,
  },
  {
    id: 10,
    movie: { id: 1, title: 'Inception', durationMinutes: 148, rating: 8.8, images: mockMovies[0].images },
    screen: { id: 7, name: 'Audi 2', theatreId: 3 },
    theatre: { id: 3, name: 'Cinepolis - Koramangala' },
    language: mockLanguages[0],
    startTime: toISO(new Date(addDays(today, 1).setHours(20, 30, 0, 0))),
    endTime: toISO(new Date(addDays(today, 1).setHours(23, 0, 0, 0))),
    basePrice: 240,
    isActive: true,
  },
]

// Generate seat maps for showtimes 1 and 2
const generateSeatMap = (showtimeId: number, basePrice: number): SeatMapResponse => {
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
  return {
    showtimeId: showtimeId,
    screenName: 'Screen 1',
    rows: rows.map((rowLabel, rowIdx) => {
      const seatTypeId = rowIdx < 3 ? 1 : rowIdx < 6 ? 2 : 3
      const seatTypeName = (rowIdx < 3 ? 'REGULAR' : rowIdx < 6 ? 'PREMIUM' : 'RECLINER') as 'REGULAR' | 'PREMIUM' | 'RECLINER'
      const priceMultiplier = rowIdx < 3 ? 1.0 : rowIdx < 6 ? 1.5 : 2.0
      const seatCount = 10
      return {
        rowLabel: rowLabel,
        seats: Array.from({ length: seatCount }, (_, i) => ({
          id: rowIdx * seatCount + i + 1 + (showtimeId - 1) * 80,
          rowLabel: rowLabel,
          seatNumber: i + 1,
          seatType: { id: seatTypeId, name: seatTypeName, priceMultiplier: priceMultiplier },
          status: (Math.random() > 0.8 ? 'BOOKED' : 'AVAILABLE') as 'AVAILABLE' | 'BOOKED',
          price: basePrice * priceMultiplier,
        })),
      }
    }),
  }
}

export const mockSeatMaps: Record<number, SeatMapResponse> = {
  1: generateSeatMap(1, 200),
  2: generateSeatMap(2, 250),
}

export const mockBookings: Booking[] = [
  {
    id: 1,
    userId: 1,
    showtime: { id: 1, movieTitle: "Mock Movie 1", screenName: "Screen 1", theatreName: "Mock Theatre", startTime: new Date(addDays(today, 2)).toISOString(), endTime: new Date(addDays(today, 2)).toISOString() },
    seats: [
      { seatId: 1, rowLabel: 'A', seatNumber: 1, seatType: 'REGULAR', price: 200 },
      { seatId: 2, rowLabel: 'A', seatNumber: 2, seatType: 'REGULAR', price: 200 },
    ],
    totalAmount: 400,
    status: 'CONFIRMED',
    bookingRef: 'BMS-ABCD1234',
    createdAt: new Date(addDays(today, -5)).toISOString(),
  },
  {
    id: 2,
    userId: 1,
    showtime: { id: 4, movieTitle: "Mock Movie 2", screenName: "Screen 2", theatreName: "Mock Theatre", startTime: new Date(addDays(today, 5)).toISOString(), endTime: new Date(addDays(today, 5)).toISOString() },
    seats: [
      { seatId: 50, rowLabel: 'F', seatNumber: 5, seatType: 'PREMIUM', price: 375 },
      { seatId: 51, rowLabel: 'F', seatNumber: 6, seatType: 'PREMIUM', price: 375 },
      { seatId: 52, rowLabel: 'F', seatNumber: 7, seatType: 'PREMIUM', price: 375 },
    ],
    totalAmount: 1125,
    status: 'PENDING',
    bookingRef: 'BMS-EFGH5678',
    createdAt: new Date(addDays(today, -2)).toISOString(),
  },
]

export const mockPayments: Payment[] = [
  {
    id: 1,
    bookingId: 1,
    amount: 400,
    status: 'SUCCESS',
    gatewayRef: 'GW-MOCK-001',
    createdAt: new Date(addDays(today, -5)).toISOString(),
  },
  {
    id: 2,
    bookingId: 2,
    amount: 1125,
    status: 'PENDING',
    gatewayRef: 'GW-MOCK-002',
    createdAt: new Date(addDays(today, -2)).toISOString(),
  },
]
