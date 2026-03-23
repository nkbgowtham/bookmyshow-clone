import { SeatMapResponse } from '@/types/seat'

interface Props {
  seatMap: SeatMapResponse
}

export default function SeatTypePricing({ seatMap }: Props) {
  // Collect unique seat types with their prices
  const typePrices = new Map<string, number>()
  for (const row of seatMap.rows) {
    for (const seat of row.seats) {
      if (!typePrices.has(seat.seatType.name)) {
        typePrices.set(seat.seatType.name, seat.price)
      }
    }
  }

  return (
    <div className="flex flex-wrap gap-4 py-3">
      {Array.from(typePrices.entries()).map(([type, price]) => (
        <div key={type} className="flex items-center gap-2 text-sm">
          <div
            className={`w-5 h-4 border rounded-sm ${
              type === 'RECLINER'
                ? 'border-purple-400 bg-purple-900/40'
                : type === 'PREMIUM'
                ? 'border-yellow-400 bg-yellow-900/40'
                : 'border-gray-400'
            }`}
          />
          <span className="text-gray-400">
            {type} — <span className="text-white font-medium">₹{price}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
