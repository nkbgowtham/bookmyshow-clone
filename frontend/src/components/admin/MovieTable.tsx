import { Movie } from '@/types/movie'

interface Props {
  movies: Movie[]
  onEdit: (movie: Movie) => void
  onDelete: (movie: Movie) => void
}

export default function MovieTable({ movies, onEdit, onDelete }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-700 text-gray-400 text-left">
            <th className="pb-3 pr-4">ID</th>
            <th className="pb-3 pr-4">Title</th>
            <th className="pb-3 pr-4">Languages</th>
            <th className="pb-3 pr-4">Duration</th>
            <th className="pb-3 pr-4">Rating</th>
            <th className="pb-3 pr-4">Active</th>
            <th className="pb-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {movies.map((movie) => (
            <tr key={movie.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
              <td className="py-3 pr-4 text-gray-400">{movie.id}</td>
              <td className="py-3 pr-4 text-white font-medium">{movie.title}</td>
              <td className="py-3 pr-4 text-gray-300">
                {movie.languages.map((l) => l.name).join(', ')}
              </td>
              <td className="py-3 pr-4 text-gray-300">{movie.durationMinutes} min</td>
              <td className="py-3 pr-4 text-yellow-400">★ {movie.rating.toFixed(1)}</td>
              <td className="py-3 pr-4">
                <span
                  className={`px-2 py-0.5 rounded-full text-xs ${
                    movie.isActive ? 'bg-green-900 text-green-400' : 'bg-gray-700 text-gray-400'
                  }`}
                >
                  {movie.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="py-3 flex gap-2">
                <button
                  onClick={() => onEdit(movie)}
                  className="text-xs text-blue-400 hover:text-blue-300 border border-blue-800 px-2 py-1 rounded transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(movie)}
                  className="text-xs text-red-400 hover:text-red-300 border border-red-900 px-2 py-1 rounded transition-colors"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
