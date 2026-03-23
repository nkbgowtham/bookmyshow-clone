import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useMovie } from '@/hooks/useMovies'
import { useShowtimes } from '@/hooks/useShowtimes'
import MovieBanner from '@/components/movies/MovieBanner'
import DateSelector from '@/components/showtimes/DateSelector'
import TheatreShowtimeList from '@/components/showtimes/TheatreShowtimeList'
import LoadingSpinner from '@/components/common/LoadingSpinner'

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>()
  const movieId = Number(id)

  const today = new Date().toISOString().split('T')[0]
  const [selectedDate, setSelectedDate] = useState(today)

  const { data: movie, isLoading: movieLoading } = useMovie(movieId)
  const { data: showtimes, isLoading: showtimesLoading } = useShowtimes({
    movieId: movieId,
    date: selectedDate,
  })

  if (movieLoading) return <LoadingSpinner size="lg" className="py-20" />
  if (!movie) return <div className="text-center text-gray-400 py-20">Movie not found</div>

  const stills = movie.images.filter((img) => img.imageType === 'STILL')

  return (
    <div>
      <MovieBanner movie={movie} />

      {/* Stills gallery */}
      {stills.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h3 className="text-white font-semibold mb-3">Photos</h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {stills.map((img) => (
              <img
                key={img.id}
                src={img.url}
                alt="Still"
                className="h-36 w-56 object-cover rounded-lg shrink-0"
              />
            ))}
          </div>
        </div>
      )}

      {/* Date + Showtimes */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <h3 className="text-white font-semibold mb-4 text-lg">Book Tickets</h3>
        <div className="mb-6">
          <DateSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />
        </div>

        {showtimesLoading ? (
          <LoadingSpinner className="py-8" />
        ) : (
          <TheatreShowtimeList showtimes={showtimes ?? []} movieId={movieId} />
        )}
      </div>
    </div>
  )
}
