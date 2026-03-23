import { BookingStatus } from '@/types/booking'

interface Props {
  status: BookingStatus
}

const statusConfig: Record<BookingStatus, { label: string; className: string }> = {
  CONFIRMED: { label: 'Confirmed', className: 'bg-green-900 text-green-300 border border-green-700' },
  PENDING: { label: 'Pending', className: 'bg-yellow-900 text-yellow-300 border border-yellow-700' },
  CANCELLED: { label: 'Cancelled', className: 'bg-red-900 text-red-300 border border-red-700' },
}

export default function StatusBadge({ status }: Props) {
  const cfg = statusConfig[status]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cfg.className}`}>
      {cfg.label}
    </span>
  )
}
