import { mockGenres, mockLanguages } from '@/mocks'

interface Props {
  selectedLanguage: number | undefined
  selectedGenre: number | undefined
  onLanguageChange: (id: number | undefined) => void
  onGenreChange: (id: number | undefined) => void
}

export default function FilterBar({ selectedLanguage, selectedGenre, onLanguageChange, onGenreChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-4 py-4">
      {/* Language dropdown */}
      <div className="flex items-center gap-2">
        <label className="text-gray-400 text-sm">Language:</label>
        <select
          value={selectedLanguage ?? ''}
          onChange={(e) => onLanguageChange(e.target.value ? Number(e.target.value) : undefined)}
          className="bg-gray-800 text-white text-sm px-3 py-1.5 rounded-lg border border-gray-700 focus:outline-none focus:border-brand-red"
        >
          <option value="">All</option>
          {mockLanguages.map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
      </div>

      {/* Genre chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-gray-400 text-sm">Genre:</span>
        <button
          onClick={() => onGenreChange(undefined)}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
            !selectedGenre
              ? 'bg-brand-red border-brand-red text-white'
              : 'border-gray-600 text-gray-300 hover:border-gray-400'
          }`}
        >
          All
        </button>
        {mockGenres.map((g) => (
          <button
            key={g.id}
            onClick={() => onGenreChange(g.id === selectedGenre ? undefined : g.id)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              selectedGenre === g.id
                ? 'bg-brand-red border-brand-red text-white'
                : 'border-gray-600 text-gray-300 hover:border-gray-400'
            }`}
          >
            {g.name}
          </button>
        ))}
      </div>
    </div>
  )
}
