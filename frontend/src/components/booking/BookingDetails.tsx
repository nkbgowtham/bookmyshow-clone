import { useBookingStore, selectTotalAmount } from '@/stores/bookingStore'

export default function BookingDetails() {
  const { selectedMovie, selectedShowtime, selectedSeats } = useBookingStore()
  const totalAmount = useBookingStore(selectTotalAmount)

  if (!selectedMovie || !selectedShowtime) {
    return <p className="text-gray-400">No booking data available.</p>
  }

  const startTime = new Date(selectedShowtime.startTime).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <div className="bg-gray-800 rounded-xl p-6 space-y-4">
      {/* Movie Info */}
      <div className="flex gap-4">
        {selectedMovie.posterUrl && (
          <img
            src={selectedMovie.posterUrl}
            alt={selectedMovie.title}
            className="w-16 h-24 object-cover rounded-lg"
          />
        )}
        <div>
          <h3 className="text-white font-bold text-lg">{selectedMovie.title}</h3>
          <p className="text-gray-400 text-sm">{selectedMovie.durationMinutes} min</p>
        </div>
      </div>

      {/* Showtime Info */}
      <div className="border-t border-gray-700 pt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-gray-400">Date & Time</p>
          <p className="text-white">{startTime}</p>
        </div>
        <div>
          <p className="text-gray-400">Theatre</p>
          <p className="text-white">{selectedShowtime.theatreName}</p>
        </div>
        <div>
          <p className="text-gray-400">Screen</p>
          <p className="text-white">{selectedShowtime.screenName}</p>
        </div>
        <div>
          <p className="text-gray-400">Seats</p>
          <p className="text-white">
            {selectedSeats.map((s) => `${s.rowLabel}${s.seatNumber}`).join(', ')}
          </p>
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="border-t border-gray-700 pt-4 space-y-2">
        {selectedSeats.map((s) => (
          <div key={s.id} className="flex justify-between text-sm text-gray-300">
            <span>
              {s.rowLabel}{s.seatNumber} ({s.seatType})
            </span>
            <span>₹{s.price}</span>
          </div>
        ))}
        <div className="flex justify-between font-bold text-white text-base border-t border-gray-700 pt-2 mt-2">
          <span>Total</span>
          <span>₹{totalAmount}</span>
        </div>
      </div>
    </div>
  )
}
