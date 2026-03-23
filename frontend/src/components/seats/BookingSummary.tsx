import { SeatInfo } from '@/types/seat'
import LockTimer from '@/components/booking/LockTimer'

interface Props {
  selectedSeats: SeatInfo[]
  lockExpiresAt: string | null
  isLocking: boolean
  onLockSeats: () => void
  onProceed: () => void
}

export default function BookingSummary({
  selectedSeats,
  lockExpiresAt,
  isLocking,
  onLockSeats,
  onProceed,
}: Props) {
  const total = selectedSeats.reduce((sum, s) => sum + s.price, 0)
  const seatLabels = selectedSeats.map((s) => `${s.rowLabel}${s.seatNumber}`).join(', ')

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-700 z-30 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          {selectedSeats.length > 0 ? (
            <>
              <p className="text-white font-semibold">
                {selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''} selected
              </p>
              <p className="text-gray-400 text-sm">{seatLabels}</p>
            </>
          ) : (
            <p className="text-gray-400">Select seats to continue</p>
          )}
        </div>

        <div className="flex items-center gap-4">
          {lockExpiresAt && <LockTimer expiresAt={lockExpiresAt} />}

          <div className="text-right">
            <p className="text-xs text-gray-400">Total</p>
            <p className="text-white font-bold text-xl">₹{total}</p>
          </div>

          {!lockExpiresAt ? (
            <button
              onClick={onLockSeats}
              disabled={selectedSeats.length === 0 || isLocking}
              className="bg-brand-red text-white px-6 py-2.5 rounded-lg font-semibold disabled:opacity-40 hover:bg-red-700 transition-colors"
            >
              {isLocking ? 'Locking...' : 'Lock Seats'}
            </button>
          ) : (
            <button
              onClick={onProceed}
              className="bg-green-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Proceed to Book
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
