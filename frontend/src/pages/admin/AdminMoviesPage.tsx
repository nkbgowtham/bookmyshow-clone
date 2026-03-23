import { useState } from 'react'
import { useMovies } from '@/hooks/useMovies'
import { useDeleteMovie } from '@/hooks/useAdminMovies'
import { Movie } from '@/types/movie'
import MovieTable from '@/components/admin/MovieTable'
import MovieFormModal from '@/components/admin/MovieFormModal'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import Pagination from '@/components/common/Pagination'
import LoadingSpinner from '@/components/common/LoadingSpinner'

export default function AdminMoviesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [deletingMovie, setDeletingMovie] = useState<Movie | null>(null)

  const { data, isLoading } = useMovies({ page, pageSize: 10 })
  const deleteMutation = useDeleteMovie()

  const filteredMovies = data?.movies.filter((m) =>
    m.title.toLowerCase().includes(search.toLowerCase())
  ) ?? []

  const totalPages = data ? Math.ceil(data.totalCount / 10) : 1

  const handleEdit = (movie: Movie) => {
    setEditingMovie(movie)
    setShowModal(true)
  }

  const handleDelete = (movie: Movie) => {
    setDeletingMovie(movie)
  }

  const handleConfirmDelete = () => {
    if (!deletingMovie) return
    deleteMutation.mutate(deletingMovie.id, {
      onSuccess: () => setDeletingMovie(null),
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white font-bold text-2xl">Manage Movies</h1>
        <button
          onClick={() => { setEditingMovie(null); setShowModal(true) }}
          className="bg-brand-red text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
        >
          + Add Movie
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title..."
          className="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 focus:outline-none focus:border-brand-red text-sm w-64"
        />
      </div>

      {/* Table */}
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        {isLoading ? (
          <LoadingSpinner className="py-12" />
        ) : (
          <MovieTable movies={filteredMovies} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Modals */}
      <MovieFormModal
        isOpen={showModal}
        movie={editingMovie}
        onClose={() => setShowModal(false)}
      />

      <ConfirmDialog
        isOpen={!!deletingMovie}
        title="Delete Movie"
        message={`Are you sure you want to delete "${deletingMovie?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingMovie(null)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
