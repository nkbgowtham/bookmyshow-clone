import { SeatRow as SeatRowType, SeatInfo } from '@/types/seat'
import Seat from './Seat'

interface Props {
  row: SeatRowType
  selectedSeatIds: Set<number>
  onSeatSelect: (seat: SeatInfo) => void
}

export default function SeatRow({ row, selectedSeatIds, onSeatSelect }: Props) {
  return (
    <div className="flex items-center gap-1 mb-1">
      <span className="w-6 text-center text-gray-500 text-xs font-mono">{row.rowLabel}</span>
      <div className="flex gap-1 flex-wrap">
        {row.seats.map((seat) => (
          <Seat
            key={seat.id}
            seat={seat}
            isSelected={selectedSeatIds.has(seat.id)}
            onSelect={onSeatSelect}
          />
        ))}
      </div>
      <span className="w-6 text-center text-gray-500 text-xs font-mono">{row.rowLabel}</span>
    </div>
  )
}
