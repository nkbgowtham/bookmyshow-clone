import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSeatMap, useLockSeats } from '@/hooks/useSeats'
import { useBookingStore } from '@/stores/bookingStore'
import SeatMap from '@/components/seats/SeatMap'
import SeatLegend from '@/components/seats/SeatLegend'
import ScreenIndicator from '@/components/seats/ScreenIndicator'
import SeatTypePricing from '@/components/seats/SeatTypePricing'
import BookingSummary from '@/components/seats/BookingSummary'
import ErrorToast from '@/components/common/ErrorToast'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { SeatInfo } from '@/types/seat'

export default function SeatSelectionPage() {
  const { id, showtimeId } = useParams<{ id: string; showtimeId: string }>()
  const navigate = useNavigate()
  const showtimeIdNum = Number(showtimeId ?? '0')

  const { selectedMovie, selectedShowtime, lockExpiresAt, setSeats } = useBookingStore()
  const { data: seatMap, isLoading } = useSeatMap(showtimeIdNum)
  const lockMutation = useLockSeats()

  const [selectedSeats, setSelectedSeats] = useState<SeatInfo[]>([])
  const [error, setError] = useState<string | null>(null)

  const selectedIds = new Set(selectedSeats.map((s) => s.id))

  const handleSeatSelect = (seat: SeatInfo) => {
    if (selectedIds.has(seat.id)) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id))
    } else {
      if (selectedSeats.length >= 10) {
        setError('You can select a maximum of 10 seats.')
        return
      }
      setSelectedSeats([...selectedSeats, seat])
    }
  }

  const handleLockSeats = () => {
    if (!selectedSeats.length) return
    setSeats(selectedSeats.map((s) => ({
      id: s.id,
      rowLabel: s.rowLabel,
      seatNumber: s.seatNumber,
      seatType: s.seatType.name,
      price: s.price,
    })))
    lockMutation.mutate(
      { showtimeId: showtimeIdNum, seatIds: selectedSeats.map((s) => s.id) },
      { onError: (err) => setError(err.message) }
    )
  }

  const handleProceed = () => {
    void navigate('/booking/confirm')
  }

  if (isLoading) return <LoadingSpinner size="lg" className="py-20" />
  if (!seatMap) return <div className="text-center text-gray-400 py-20">Failed to load seat map</div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-32">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => void navigate(`/movies/${id}`)}
          className="text-gray-400 hover:text-white transition-colors text-sm mb-3 block"
        >
          &#8592; Back to movie
        </button>
        <h2 className="text-white font-bold text-xl">{selectedMovie?.title}</h2>
        {selectedShowtime && (
          <p className="text-gray-400 text-sm">
            {selectedShowtime.theatreName} &bull; {selectedShowtime.screenName} &bull;{' '}
            {new Date(selectedShowtime.startTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
          </p>
        )}
      </div>

      <SeatLegend />
      <ScreenIndicator />
      <SeatMap seatMap={seatMap} selectedSeatIds={selectedIds} onSeatSelect={handleSeatSelect} />
      <SeatTypePricing seatMap={seatMap} />

      {error && <ErrorToast message={error} onClose={() => setError(null)} />}

      <BookingSummary
        selectedSeats={selectedSeats}
        lockExpiresAt={lockExpiresAt}
        isLocking={lockMutation.isPending}
        onLockSeats={handleLockSeats}
        onProceed={handleProceed}
      />
    </div>
  )
}
