import { useState, useEffect, type FormEvent } from 'react'
import { Showtime } from '@/types/showtime'
import { mockMovies, mockTheatres, mockScreens, mockLanguages } from '@/mocks'
import { useCreateShowtime, useUpdateShowtime } from '@/hooks/useAdminShowtimes'

interface Props {
  isOpen: boolean
  showtime: Showtime | null
  onClose: () => void
}

export default function ShowtimeFormModal({ isOpen, showtime, onClose }: Props) {
  const createMutation = useCreateShowtime()
  const updateMutation = useUpdateShowtime()

  const [form, setForm] = useState({
    movieId: 1,
    theatreId: 1,
    screenId: 1,
    languageId: 1,
    startTime: '',
    basePrice: 200,
    isActive: true,
  })

  const availableScreens = mockScreens.filter((s) => s.theatreId === form.theatreId)

  useEffect(() => {
    if (showtime) {
      setForm({
        movieId: showtime.movie.id,
        theatreId: showtime.theatre.id,
        screenId: showtime.screen.id,
        languageId: showtime.language.id,
        startTime: showtime.startTime.slice(0, 16),
        basePrice: showtime.basePrice,
        isActive: showtime.isActive,
      })
    } else {
      setForm({ movieId: 1, theatreId: 1, screenId: 1, languageId: 1, startTime: '', basePrice: 200, isActive: true })
    }
  }, [showtime])

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (showtime) {
      updateMutation.mutate({ id: showtime.id, startTime: form.startTime, basePrice: form.basePrice, isActive: form.isActive }, { onSuccess: onClose })
    } else {
      createMutation.mutate(
        { movieId: form.movieId, screenId: form.screenId, languageId: form.languageId, startTime: form.startTime, basePrice: form.basePrice },
        { onSuccess: onClose }
      )
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-white font-semibold">{showtime ? 'Edit Showtime' : 'Add Showtime'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-gray-400 text-sm mb-1">Movie</label>
            <select
              value={form.movieId}
              onChange={(e) => setForm({ ...form, movieId: Number(e.target.value) })}
              disabled={!!showtime}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
            >
              {mockMovies.map((m) => (
                <option key={m.id} value={m.id}>{m.title} ({m.durationMinutes} min)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1">Theatre</label>
            <select
              value={form.theatreId}
              onChange={(e) => {
                const tid = Number(e.target.value)
                const firstScreen = mockScreens.find((s) => s.theatreId === tid)
                setForm({ ...form, theatreId: tid, screenId: firstScreen?.id ?? 1 })
              }}
              disabled={!!showtime}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
            >
              {mockTheatres.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1">Screen</label>
            <select
              value={form.screenId}
              onChange={(e) => setForm({ ...form, screenId: Number(e.target.value) })}
              disabled={!!showtime}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
            >
              {availableScreens.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1">Language</label>
            <select
              value={form.languageId}
              onChange={(e) => setForm({ ...form, languageId: Number(e.target.value) })}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
            >
              {mockLanguages.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-400 text-sm mb-1">Start Time</label>
              <input
                type="datetime-local"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                required
                className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Base Price (₹)</label>
              <input
                type="number"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })}
                min={0}
                step={0.01}
                className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm">Cancel</button>
            <button type="submit" disabled={isPending} className="px-4 py-2 bg-brand-red text-white rounded-lg hover:bg-red-700 transition-colors text-sm disabled:opacity-40">
              {isPending ? 'Saving...' : showtime ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
