interface SeatItem {
  id: number
  rowLabel: string
  seatNumber: number
  seatType: string
  price: number
}

interface Props {
  seats: SeatItem[]
  totalAmount: number
}

export default function PriceSummary({ seats, totalAmount }: Props) {
  return (
    <div className="bg-gray-800 rounded-xl p-4 space-y-3">
      <h3 className="text-white font-semibold">Price Breakdown</h3>
      {seats.map((s) => (
        <div key={s.id} className="flex justify-between text-sm text-gray-300">
          <span>
            Seat {s.rowLabel}{s.seatNumber} ({s.seatType})
          </span>
          <span>₹{s.price}</span>
        </div>
      ))}
      <div className="flex justify-between font-bold text-white text-base border-t border-gray-700 pt-3">
        <span>Total Amount</span>
        <span>₹{totalAmount}</span>
      </div>
    </div>
  )
}
