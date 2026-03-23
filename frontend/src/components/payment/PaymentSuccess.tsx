import { useNavigate } from 'react-router-dom'

interface Props {
  bookingRef: string
}

export default function PaymentSuccess({ bookingRef }: Props) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-green-900 border-4 border-green-500 flex items-center justify-center mb-6 animate-bounce">
        <span className="text-green-400 text-3xl">✓</span>
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Booking Confirmed!</h2>
      <p className="text-gray-400 mb-4">Your booking has been successfully confirmed.</p>
      <div className="bg-gray-800 rounded-xl px-6 py-4 mb-8">
        <p className="text-gray-400 text-sm mb-1">Booking Reference</p>
        <p className="text-brand-red font-mono font-bold text-xl">{bookingRef}</p>
      </div>
      <div className="flex gap-4">
        <button
          onClick={() => void navigate('/bookings')}
          className="bg-brand-red text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-red-700 transition-colors"
        >
          View My Bookings
        </button>
        <button
          disabled
          className="bg-gray-700 text-gray-400 px-6 py-2.5 rounded-xl font-semibold cursor-not-allowed opacity-50"
        >
          Download Ticket (Soon)
        </button>
      </div>
    </div>
  )
}
