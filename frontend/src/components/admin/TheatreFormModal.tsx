import { useState, useEffect, type FormEvent } from 'react'
import { Theatre } from '@/types/theatre'
import { mockCities } from '@/mocks'
import { useCreateTheatre, useUpdateTheatre } from '@/hooks/useAdminTheatres'

interface Props {
  isOpen: boolean
  theatre: Theatre | null
  onClose: () => void
}

export default function TheatreFormModal({ isOpen, theatre, onClose }: Props) {
  const createMutation = useCreateTheatre()
  const updateMutation = useUpdateTheatre()

  const [form, setForm] = useState({ name: '', cityId: 1, address: '', isActive: true })

  useEffect(() => {
    if (theatre) {
      setForm({ name: theatre.name, cityId: theatre.city.id, address: theatre.address, isActive: theatre.isActive })
    } else {
      setForm({ name: '', cityId: 1, address: '', isActive: true })
    }
  }, [theatre])

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (theatre) {
      updateMutation.mutate({ id: theatre.id, ...form }, { onSuccess: onClose })
    } else {
      createMutation.mutate(form, { onSuccess: onClose })
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-white font-semibold">{theatre ? 'Edit Theatre' : 'Add Theatre'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-gray-400 text-sm mb-1">Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1">City *</label>
            <select
              value={form.cityId}
              onChange={(e) => setForm({ ...form, cityId: Number(e.target.value) })}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
            >
              {mockCities.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1">Address</label>
            <textarea
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              rows={2}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm resize-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm">Cancel</button>
            <button type="submit" disabled={isPending} className="px-4 py-2 bg-brand-red text-white rounded-lg hover:bg-red-700 transition-colors text-sm disabled:opacity-40">
              {isPending ? 'Saving...' : theatre ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
