interface Props {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function Pagination({ currentPage, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
    return start + i
  })

  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1.5 rounded bg-gray-700 text-white disabled:opacity-40 hover:bg-gray-600 transition-colors"
      >
        Prev
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`w-9 h-9 rounded text-sm font-medium transition-colors ${
            p === currentPage
              ? 'bg-brand-red text-white'
              : 'bg-gray-700 text-white hover:bg-gray-600'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 rounded bg-gray-700 text-white disabled:opacity-40 hover:bg-gray-600 transition-colors"
      >
        Next
      </button>
    </div>
  )
}
