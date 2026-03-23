import { SeatMapResponse, SeatInfo } from '@/types/seat'
import SeatRow from './SeatRow'

interface Props {
  seatMap: SeatMapResponse
  selectedSeatIds: Set<number>
  onSeatSelect: (seat: SeatInfo) => void
}

export default function SeatMap({ seatMap, selectedSeatIds, onSeatSelect }: Props) {
  return (
    <div className="overflow-x-auto">
      <div className="inline-block min-w-full">
        {seatMap.rows.map((row) => (
          <SeatRow
            key={row.rowLabel}
            row={row}
            selectedSeatIds={selectedSeatIds}
            onSeatSelect={onSeatSelect}
          />
        ))}
      </div>
    </div>
  )
}
