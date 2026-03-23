interface Props {
  bookingRef: string
  amount: number
  movieTitle: string
  showtime: string
}

export default function PaymentSummary({ bookingRef, amount, movieTitle, showtime }: Props) {
  return (
    <div className="bg-gray-800 rounded-xl p-4 mb-6">
      <h3 className="text-white font-semibold mb-3">Order Summary</h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-400">Movie</span>
          <span className="text-white">{movieTitle}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Show</span>
          <span className="text-white">{showtime}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Booking Ref</span>
          <span className="text-brand-red font-mono text-xs">{bookingRef}</span>
        </div>
        <div className="flex justify-between font-bold text-base border-t border-gray-700 pt-2 mt-2">
          <span className="text-white">Amount Payable</span>
          <span className="text-white">₹{amount}</span>
        </div>
      </div>
    </div>
  )
}
