import { useNavigate } from 'react-router-dom'
import { useBookingStore } from '@/stores/bookingStore'
import { useCreateBooking } from '@/hooks/useBookings'
import BookingDetails from '@/components/booking/BookingDetails'
import LockTimer from '@/components/booking/LockTimer'
import LoadingSpinner from '@/components/common/LoadingSpinner'

export default function BookingConfirmPage() {
  const navigate = useNavigate()
  const { selectedShowtime, selectedSeats, lockExpiresAt, selectedMovie } = useBookingStore()
  const createBooking = useCreateBooking()

  if (!selectedShowtime || !selectedMovie || selectedSeats.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-gray-400 mb-4">No booking in progress.</p>
        <button onClick={() => void navigate('/')} className="text-brand-red hover:underline">
          Browse Movies
        </button>
      </div>
    )
  }

  const handleConfirm = () => {
    createBooking.mutate(
      { showtime_id: selectedShowtime.id, seatIds: selectedSeats.map((s) => s.id) },
      { onSuccess: () => void navigate('/booking/payment') }
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white font-bold text-2xl">Confirm Booking</h1>
        {lockExpiresAt && (
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Lock expires:</span>
            <LockTimer
              expiresAt={lockExpiresAt}
              onExpired={() => void navigate(`/movies/${selectedMovie.id}`)}
            />
          </div>
        )}
      </div>

      <BookingDetails />

      <div className="flex gap-3 mt-6">
        <button
          onClick={() => void navigate(-1)}
          className="flex-1 py-3 bg-gray-700 text-white rounded-xl font-semibold hover:bg-gray-600 transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleConfirm}
          disabled={createBooking.isPending}
          className="flex-1 py-3 bg-brand-red text-white rounded-xl font-semibold hover:bg-red-700 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {createBooking.isPending ? <><LoadingSpinner size="sm" /> Booking...</> : 'Confirm & Pay'}
        </button>
      </div>

      {createBooking.isError && (
        <p className="text-red-400 text-sm text-center mt-3">
          {createBooking.error?.message ?? 'Failed to create booking.'}
        </p>
      )}
    </div>
  )
}
