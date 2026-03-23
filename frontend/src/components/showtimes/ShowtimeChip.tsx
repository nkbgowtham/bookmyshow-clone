import { Showtime } from '@/types/showtime'

interface Props {
  showtime: Showtime
  onClick: (showtime: Showtime) => void
}

export default function ShowtimeChip({ showtime, onClick }: Props) {
  const time = new Date(showtime.startTime).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })

  return (
    <button
      onClick={() => onClick(showtime)}
      className="flex flex-col items-center px-4 py-2 border border-green-700 rounded-lg hover:border-brand-red hover:bg-red-900/20 transition-all group"
    >
      <span className="text-sm font-semibold text-green-400 group-hover:text-brand-red">{time}</span>
      <span className="text-xs text-gray-400 mt-0.5">₹{showtime.basePrice}</span>
      <span className="text-xs text-gray-500">{showtime.language.name}</span>
    </button>
  )
}
