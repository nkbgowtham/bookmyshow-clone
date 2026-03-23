import { Booking } from '@/types/booking'
import BookingCard from './BookingCard'

interface Props {
  bookings: Booking[]
}

export default function BookingList({ bookings }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {bookings.map((booking) => (
        <BookingCard key={booking.id} booking={booking} />
      ))}
    </div>
  )
}
