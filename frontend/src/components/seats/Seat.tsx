import { SeatInfo, SeatStatus } from '@/types/seat'

interface Props {
  seat: SeatInfo
  isSelected: boolean
  onSelect: (seat: SeatInfo) => void
}

const statusStyles: Record<SeatStatus | 'SELECTED', string> = {
  AVAILABLE: 'border-gray-400 text-gray-400 hover:border-blue-400 hover:bg-blue-900/30 cursor-pointer',
  SELECTED: 'border-blue-400 bg-blue-600 text-white cursor-pointer',
  LOCKED: 'border-yellow-600 bg-yellow-900/50 text-yellow-600 cursor-not-allowed',
  BOOKED: 'border-gray-700 bg-gray-700 text-gray-600 cursor-not-allowed',
}

export default function Seat({ seat, isSelected, onSelect }: Props) {
  const styleKey: SeatStatus | 'SELECTED' = isSelected ? 'SELECTED' : seat.status
  const style = statusStyles[styleKey]
  const isClickable = seat.status === 'AVAILABLE'

  const typeShape = seat.seatType.name === 'RECLINER' ? 'rounded-t-xl' : 'rounded-sm'

  return (
    <button
      onClick={() => isClickable && onSelect(seat)}
      disabled={!isClickable}
      title={`${seat.rowLabel}${seat.seatNumber} - ${seat.seatType.name} - ₹${seat.price}`}
      className={`w-7 h-6 text-xs border flex items-center justify-center transition-all ${style} ${typeShape}`}
    >
      {seat.seatNumber}
    </button>
  )
}
