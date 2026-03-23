import { useNavigate } from 'react-router-dom'
import { Movie } from '@/types/movie'

interface Props {
  movie: Movie
}

export default function MovieCard({ movie }: Props) {
  const navigate = useNavigate()
  const poster = movie.images.find((img) => img.imageType === 'POSTER')

  return (
    <div
      className="bg-gray-800 rounded-xl overflow-hidden cursor-pointer group hover:ring-2 hover:ring-brand-red transition-all duration-200 shadow-lg"
      onClick={() => void navigate(`/movies/${movie.id}`)}
    >
      {/* Poster */}
      <div className="relative aspect-[2/3] overflow-hidden bg-gray-700">
        {poster ? (
          <img
            src={poster.url}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">
            No Image
          </div>
        )}
        {/* Rating badge */}
        <div className="absolute top-2 right-2 bg-black/70 text-yellow-400 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
          <span>★</span>
          <span>{movie.rating.toFixed(1)}</span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-white font-semibold text-sm truncate mb-1">{movie.title}</h3>
        <div className="flex flex-wrap gap-1 mb-2">
          {movie.genres.slice(0, 2).map((g) => (
            <span key={g.id} className="text-xs bg-gray-700 text-gray-300 px-1.5 py-0.5 rounded">
              {g.name}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-1 mb-3">
          {movie.languages.slice(0, 3).map((l) => (
            <span key={l.id} className="text-xs bg-gray-900 text-gray-400 px-1.5 py-0.5 rounded border border-gray-700">
              {l.name}
            </span>
          ))}
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); void navigate(`/movies/${movie.id}`) }}
          className="w-full bg-brand-red text-white text-sm py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
        >
          Book Now
        </button>
      </div>
    </div>
  )
}
