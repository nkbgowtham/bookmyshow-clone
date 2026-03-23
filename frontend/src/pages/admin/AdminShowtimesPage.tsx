import { useState } from 'react'
import { useShowtimes } from '@/hooks/useShowtimes'
import { Showtime } from '@/types/showtime'
import ShowtimeTable from '@/components/admin/ShowtimeTable'
import ShowtimeFormModal from '@/components/admin/ShowtimeFormModal'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Pagination from '@/components/common/Pagination'
import { mockMovies, mockTheatres } from '@/mocks'

export default function AdminShowtimesPage() {
  const [page, setPage] = useState(1)
  const [editingShowtime, setEditingShowtime] = useState<Showtime | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [filterDate, setFilterDate] = useState('')
  const [filterMovieId, setFilterMovieId] = useState<number | undefined>()
  const [filterTheatreId, setFilterTheatreId] = useState<number | undefined>()

  const { data: showtimes, isLoading } = useShowtimes({
    movieId: filterMovieId,
    theatreId: filterTheatreId,
    date: filterDate || undefined,
  })

  const handleEdit = (showtime: Showtime) => {
    setEditingShowtime(showtime)
    setShowModal(true)
  }

  const totalPages = 1

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white font-bold text-2xl">Manage Showtimes</h1>
        <button
          onClick={() => { setEditingShowtime(null); setShowModal(true) }}
          className="bg-brand-red text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
        >
          + Add Showtime
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-brand-red text-sm"
        />
        <select
          value={filterMovieId ?? ''}
          onChange={(e) => setFilterMovieId(e.target.value ? Number(e.target.value) : undefined)}
          className="bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-brand-red text-sm"
        >
          <option value="">All Movies</option>
          {mockMovies.map((m) => (
            <option key={m.id} value={m.id}>{m.title}</option>
          ))}
        </select>
        <select
          value={filterTheatreId ?? ''}
          onChange={(e) => setFilterTheatreId(e.target.value ? Number(e.target.value) : undefined)}
          className="bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-brand-red text-sm"
        >
          <option value="">All Theatres</option>
          {mockTheatres.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>

      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        {isLoading ? (
          <LoadingSpinner className="py-12" />
        ) : (
          <ShowtimeTable showtimes={showtimes ?? []} onEdit={handleEdit} />
        )}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <ShowtimeFormModal
        isOpen={showModal}
        showtime={editingShowtime}
        onClose={() => setShowModal(false)}
      />
    </div>
  )
}
