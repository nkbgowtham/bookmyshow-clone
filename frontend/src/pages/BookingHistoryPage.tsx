import { useState } from 'react'
import { useUserBookings } from '@/hooks/useBookings'
import BookingList from '@/components/booking/BookingList'
import Pagination from '@/components/common/Pagination'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { useNavigate } from 'react-router-dom'

export default function BookingHistoryPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useUserBookings(page)
  const navigate = useNavigate()

  const totalPages = data ? Math.ceil(data.totalCount / 10) : 1

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-white font-bold text-2xl mb-6">My Bookings</h1>

      {isLoading && <LoadingSpinner size="lg" className="py-16" />}

      {!isLoading && data?.bookings.length === 0 && (
        <EmptyState
          icon="🎟️"
          title="No bookings yet"
          description="Browse movies and book your first ticket!"
          actionLabel="Browse Movies"
          onAction={() => void navigate('/')}
        />
      )}

      {!isLoading && data && data.bookings.length > 0 && (
        <>
          <BookingList bookings={data.bookings} />
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
