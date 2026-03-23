import { useNavigate } from 'react-router-dom'

interface Props {
  onRetry: () => void
}

export default function PaymentFailed({ onRetry }: Props) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-red-900 border-4 border-red-500 flex items-center justify-center mb-6">
        <span className="text-red-400 text-3xl">✗</span>
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Payment Failed</h2>
      <p className="text-gray-400 mb-8">Something went wrong with your payment. Please try again.</p>
      <div className="flex gap-4">
        <button
          onClick={onRetry}
          className="bg-brand-red text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
        <button
          onClick={() => void navigate('/bookings')}
          className="bg-gray-700 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-gray-600 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
