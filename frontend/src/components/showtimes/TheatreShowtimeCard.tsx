import { useNavigate } from 'react-router-dom'
import { Showtime } from '@/types/showtime'
import { useBookingStore } from '@/stores/bookingStore'
import ShowtimeChip from './ShowtimeChip'

interface Props {
  theatreId: number
  theatreName: string
  theatreAddress?: string
  showtimes: Showtime[]
  movieId: number
}

export default function TheatreShowtimeCard({ theatreName, theatreAddress, showtimes, movieId }: Props) {
  const navigate = useNavigate()
  const { setShowtime, setMovie } = useBookingStore()

  const handleShowtimeClick = (showtime: Showtime) => {
    setMovie({
      id: showtime.movie.id,
      title: showtime.movie.title,
      posterUrl: showtime.movie.images.find((img) => img.imageType === 'POSTER')?.url ?? '',
      durationMinutes: showtime.movie.durationMinutes,
    })
    setShowtime({
      id: showtime.id,
      startTime: showtime.startTime,
      endTime: showtime.endTime,
      theatreName: showtime.theatre.name,
      screenName: showtime.screen.name,
      basePrice: showtime.basePrice,
    })
    void navigate(`/movies/${movieId}/book/${showtime.id}/seats`)
  }

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      <div className="mb-3">
        <h3 className="text-white font-semibold">{theatreName}</h3>
        {theatreAddress && <p className="text-gray-400 text-sm">{theatreAddress}</p>}
      </div>
      <div className="flex flex-wrap gap-3">
        {showtimes.map((st) => (
          <ShowtimeChip key={st.id} showtime={st} onClick={handleShowtimeClick} />
        ))}
      </div>
    </div>
  )
}
