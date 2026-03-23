import { useState } from 'react'
import { Booking } from '@/types/booking'
import StatusBadge from '@/components/common/StatusBadge'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { useCancelBooking } from '@/hooks/useBookings'

interface Props {
  booking: Booking
}

export default function BookingCard({ booking }: Props) {
  const [showCancel, setShowCancel] = useState(false)
  const [copied, setCopied] = useState(false)
  const cancelMutation = useCancelBooking()

  const startTime = new Date(booking.showtime.startTime)
  const isFuture = startTime > new Date()
  const canCancel = booking.status === 'CONFIRMED' && isFuture

  const handleCopy = () => {
    void navigator.clipboard.writeText(booking.bookingRef).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  const handleCancel = () => {
    cancelMutation.mutate(booking.id, {
      onSuccess: () => setShowCancel(false),
    })
  }

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-gray-600 transition-colors">
      <div className="flex gap-4 p-4">
        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-white font-semibold truncate">{booking.showtime.movieTitle}</h3>
            <StatusBadge status={booking.status} />
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm mb-3">
            <div>
              <span className="text-gray-400">Date: </span>
              <span className="text-gray-200">
                {startTime.toLocaleDateString('en-IN', { dateStyle: 'medium' })}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Time: </span>
              <span className="text-gray-200">
                {startTime.toLocaleTimeString('en-IN', { timeStyle: 'short' })}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Theatre: </span>
              <span className="text-gray-200 truncate">{booking.showtime.theatreName}</span>
            </div>
            <div>
              <span className="text-gray-400">Screen: </span>
              <span className="text-gray-200">{booking.showtime.screenName}</span>
            </div>
            <div>
              <span className="text-gray-400">Seats: </span>
              <span className="text-gray-200">
                {booking.seats.map((s) => `${s.rowLabel}${s.seatNumber}`).join(', ')}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Total: </span>
              <span className="text-white font-semibold">₹{booking.totalAmount}</span>
            </div>
          </div>

          {/* Booking Ref */}
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-xs">Ref:</span>
            <code className="text-brand-red text-xs font-mono">{booking.bookingRef}</code>
            <button
              onClick={handleCopy}
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>

      {/* Actions */}
      {canCancel && (
        <div className="px-4 pb-4">
          <button
            onClick={() => setShowCancel(true)}
            className="text-sm text-red-400 hover:text-red-300 transition-colors border border-red-800 px-3 py-1 rounded-lg hover:bg-red-900/20"
          >
            Cancel Booking
          </button>
        </div>
      )}

      <ConfirmDialog
        isOpen={showCancel}
        title="Cancel Booking"
        message={`Are you sure you want to cancel booking ${booking.bookingRef}? This action cannot be undone.`}
        confirmLabel="Yes, Cancel"
        onConfirm={handleCancel}
        onCancel={() => setShowCancel(false)}
        isLoading={cancelMutation.isPending}
      />
    </div>
  )
}
