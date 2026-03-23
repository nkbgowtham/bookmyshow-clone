import { useState } from 'react'

interface RowConfig {
  id: number
  label: string
  count: number
  type: 'REGULAR' | 'PREMIUM' | 'RECLINER'
}

// Exported without the internal `id` field for callers
export interface RowConfigPublic {
  label: string
  count: number
  type: 'REGULAR' | 'PREMIUM' | 'RECLINER'
}

let _nextId = 1

interface Props {
  onChange: (rows: RowConfigPublic[]) => void
}

export default function SeatLayoutBuilder({ onChange }: Props) {
  const [rows, setRows] = useState<RowConfig[]>([
    { id: _nextId++, label: 'A', count: 10, type: 'REGULAR' },
  ])

  const toPublic = (r: RowConfig): RowConfigPublic => ({ label: r.label, count: r.count, type: r.type })

  const addRow = () => {
    const nextLabel = String.fromCharCode(65 + rows.length)
    const updated = [...rows, { id: _nextId++, label: nextLabel, count: 10, type: 'REGULAR' as const }]
    setRows(updated)
    onChange(updated.map(toPublic))
  }

  const removeRow = (id: number) => {
    const updated = rows.filter((r) => r.id !== id)
    setRows(updated)
    onChange(updated.map(toPublic))
  }

  const updateRow = (id: number, field: keyof RowConfigPublic, value: string | number) => {
    const updated = rows.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    setRows(updated)
    onChange(updated.map(toPublic))
  }

  const totalSeats = rows.reduce((sum, r) => sum + r.count, 0)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-gray-400 text-sm">Total seats: <span className="text-white">{totalSeats}</span></span>
        <button
          type="button"
          onClick={addRow}
          className="text-xs text-green-400 border border-green-800 px-3 py-1 rounded hover:bg-green-900/20 transition-colors"
        >
          + Add Row
        </button>
      </div>

      <div className="space-y-2 max-h-48 overflow-y-auto">
        {rows.map((row) => (
          <div key={row.id} className="flex items-center gap-2 bg-gray-700 rounded-lg p-2">
            <input
              type="text"
              value={row.label}
              onChange={(e) => updateRow(row.id, 'label', e.target.value)}
              maxLength={2}
              className="w-10 bg-gray-600 text-white text-center px-1 py-1 rounded text-sm border border-gray-500 focus:outline-none"
            />
            <input
              type="number"
              value={row.count}
              onChange={(e) => updateRow(row.id, 'count', Number(e.target.value))}
              min={1}
              max={30}
              className="w-14 bg-gray-600 text-white px-2 py-1 rounded text-sm border border-gray-500 focus:outline-none"
            />
            <select
              value={row.type}
              onChange={(e) => updateRow(row.id, 'type', e.target.value)}
              className="flex-1 bg-gray-600 text-white px-2 py-1 rounded text-sm border border-gray-500 focus:outline-none"
            >
              <option value="REGULAR">Regular</option>
              <option value="PREMIUM">Premium</option>
              <option value="RECLINER">Recliner</option>
            </select>
            <button
              type="button"
              onClick={() => removeRow(row.id)}
              className="text-red-400 hover:text-red-300 text-sm px-1"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Preview */}
      <div className="bg-gray-900 rounded-lg p-3 mt-2">
        <p className="text-gray-500 text-xs mb-2 uppercase tracking-wide">Preview</p>
        {rows.map((row) => (
          <div key={row.id} className="flex items-center gap-1 mb-1">
            <span className="text-gray-500 text-xs w-4">{row.label}</span>
            {Array.from({ length: Math.min(row.count, 20) }, (_, i) => (
              <div
                key={i}
                className={`w-3 h-2.5 rounded-sm border ${
                  row.type === 'RECLINER' ? 'border-purple-600' : row.type === 'PREMIUM' ? 'border-yellow-600' : 'border-gray-500'
                }`}
              />
            ))}
            {row.count > 20 && <span className="text-gray-600 text-xs">+{row.count - 20}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
