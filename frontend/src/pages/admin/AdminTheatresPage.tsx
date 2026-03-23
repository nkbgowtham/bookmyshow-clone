import { useState } from 'react'
import { useTheatres } from '@/hooks/useTheatres'
import { Theatre } from '@/types/theatre'
import TheatreTable from '@/components/admin/TheatreTable'
import TheatreFormModal from '@/components/admin/TheatreFormModal'
import ScreensPanel from '@/components/admin/ScreensPanel'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Pagination from '@/components/common/Pagination'

export default function AdminTheatresPage() {
  const [page, setPage] = useState(1)
  const [editingTheatre, setEditingTheatre] = useState<Theatre | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [screensTheatre, setScreensTheatre] = useState<Theatre | null>(null)

  const { data: theatres, isLoading } = useTheatres()

  const handleEdit = (theatre: Theatre) => {
    setEditingTheatre(theatre)
    setShowModal(true)
  }

  const handleManageScreens = (theatre: Theatre) => {
    setScreensTheatre(theatre)
  }

  const totalPages = 1

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white font-bold text-2xl">Manage Theatres</h1>
        <button
          onClick={() => { setEditingTheatre(null); setShowModal(true) }}
          className="bg-brand-red text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
        >
          + Add Theatre
        </button>
      </div>

      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        {isLoading ? (
          <LoadingSpinner className="py-12" />
        ) : (
          <TheatreTable
            theatres={theatres ?? []}
            onEdit={handleEdit}
            onManageScreens={handleManageScreens}
          />
        )}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <TheatreFormModal
        isOpen={showModal}
        theatre={editingTheatre}
        onClose={() => setShowModal(false)}
      />

      {screensTheatre && (
        <ScreensPanel theatre={screensTheatre} onClose={() => setScreensTheatre(null)} />
      )}
    </div>
  )
}
