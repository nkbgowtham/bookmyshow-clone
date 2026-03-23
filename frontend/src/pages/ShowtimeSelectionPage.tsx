import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useShowtimes } from '@/hooks/useShowtimes'
import { useBookingStore } from '@/stores/bookingStore'
import DateSelector from '@/components/showtimes/DateSelector'
import TheatreShowtimeList from '@/components/showtimes/TheatreShowtimeList'
import LoadingSpinner from '@/components/common/LoadingSpinner'

export default function ShowtimeSelectionPage() {
  const { id } = useParams<{ id: string }>()
  const movieId = Number(id)
  const navigate = useNavigate()

  const { selectedMovie } = useBookingStore()
  const today = new Date().toISOString().split('T')[0]
  const [selectedDate, setSelectedDate] = useState(today)

  const { data: showtimes, isLoading } = useShowtimes({ movieId: movieId, date: selectedDate })

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => void navigate(`/movies/${movieId}`)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          &#8592; Back
        </button>
        <div>
          <h2 className="text-white font-bold text-xl">{selectedMovie?.title ?? 'Select Showtime'}</h2>
          {selectedMovie && (
            <p className="text-gray-400 text-sm">{selectedMovie.durationMinutes} min</p>
          )}
        </div>
      </div>

      <div className="mb-6">
        <DateSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />
      </div>

      {isLoading ? (
        <LoadingSpinner className="py-8" />
      ) : (
        <TheatreShowtimeList showtimes={showtimes ?? []} movieId={movieId} />
      )}
    </div>
  )
}
