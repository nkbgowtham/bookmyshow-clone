import { useState, useEffect, type FormEvent } from 'react'
import { Movie } from '@/types/movie'
import { mockLanguages, mockGenres } from '@/mocks'
import { useCreateMovie, useUpdateMovie } from '@/hooks/useAdminMovies'

interface Props {
  isOpen: boolean
  movie: Movie | null
  onClose: () => void
}

export default function MovieFormModal({ isOpen, movie, onClose }: Props) {
  const createMutation = useCreateMovie()
  const updateMutation = useUpdateMovie()

  const [form, setForm] = useState({
    title: '',
    description: '',
    durationMinutes: 120,
    releaseDate: '',
    rating: 7.0,
    languageIds: [] as number[],
    genreIds: [] as number[],
  })

  useEffect(() => {
    if (movie) {
      setForm({
        title: movie.title,
        description: movie.description,
        durationMinutes: movie.durationMinutes,
        releaseDate: movie.releaseDate,
        rating: movie.rating,
        languageIds: movie.languages.map((l) => l.id),
        genreIds: movie.genres.map((g) => g.id),
      })
    } else {
      setForm({ title: '', description: '', durationMinutes: 120, releaseDate: '', rating: 7.0, languageIds: [], genreIds: [] })
    }
  }, [movie])

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (movie) {
      updateMutation.mutate({ id: movie.id, ...form }, { onSuccess: onClose })
    } else {
      createMutation.mutate(form, { onSuccess: onClose })
    }
  }

  const toggleId = (arr: number[], id: number) =>
    arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 overflow-y-auto p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-white font-semibold">{movie ? 'Edit Movie' : 'Add Movie'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-gray-400 text-sm mb-1">Title *</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-400 text-sm mb-1">Duration (min)</label>
              <input
                type="number"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                min={1}
                className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Rating (0-10)</label>
              <input
                type="number"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                min={0}
                max={10}
                step={0.1}
                className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1">Release Date</label>
            <input
              type="date"
              value={form.releaseDate}
              onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-2">Languages</label>
            <div className="flex flex-wrap gap-2">
              {mockLanguages.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setForm({ ...form, languageIds: toggleId(form.languageIds, l.id) })}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    form.languageIds.includes(l.id)
                      ? 'bg-brand-red border-brand-red text-white'
                      : 'border-gray-600 text-gray-300'
                  }`}
                >
                  {l.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-2">Genres</label>
            <div className="flex flex-wrap gap-2">
              {mockGenres.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setForm({ ...form, genreIds: toggleId(form.genreIds, g.id) })}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    form.genreIds.includes(g.id)
                      ? 'bg-brand-red border-brand-red text-white'
                      : 'border-gray-600 text-gray-300'
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="px-4 py-2 bg-brand-red text-white rounded-lg hover:bg-red-700 transition-colors text-sm disabled:opacity-40">
              {isPending ? 'Saving...' : movie ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
