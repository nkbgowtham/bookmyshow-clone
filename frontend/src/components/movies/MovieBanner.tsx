import { Movie } from '@/types/movie'

interface Props {
  movie: Movie
}

export default function MovieBanner({ movie }: Props) {
  const banner = movie.images.find((img) => img.imageType === 'BANNER')
  const poster = movie.images.find((img) => img.imageType === 'POSTER')

  return (
    <div className="relative w-full overflow-hidden bg-gray-900">
      {/* Banner background */}
      {banner && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${banner.url})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-brand-dark via-brand-dark/70 to-transparent" />
        </div>
      )}

      <div className="relative max-w-7xl mx-auto px-4 py-10 flex gap-6">
        {/* Poster */}
        {poster && (
          <div className="hidden md:block shrink-0">
            <img
              src={poster.url}
              alt={movie.title}
              className="w-48 h-72 object-cover rounded-xl shadow-2xl"
            />
          </div>
        )}

        {/* Info */}
        <div className="flex flex-col justify-center gap-3">
          <h1 className="text-3xl md:text-4xl font-bold text-white">{movie.title}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-300">
            <span className="flex items-center gap-1 text-yellow-400 font-semibold text-base">
              <span>★</span> {movie.rating.toFixed(1)}/10
            </span>
            <span>{movie.durationMinutes} min</span>
            <span>{new Date(movie.releaseDate).getFullYear()}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {movie.genres.map((g) => (
              <span key={g.id} className="bg-brand-red/20 border border-brand-red/40 text-red-300 text-xs px-2 py-1 rounded-full">
                {g.name}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {movie.languages.map((l) => (
              <span key={l.id} className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded border border-gray-600">
                {l.name}
              </span>
            ))}
          </div>
          <p className="text-gray-300 text-sm max-w-xl leading-relaxed">{movie.description}</p>
        </div>
      </div>
    </div>
  )
}
