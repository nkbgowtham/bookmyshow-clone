import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMovies } from '@/hooks/useMovies'
import MovieGrid from '@/components/movies/MovieGrid'
import FilterBar from '@/components/movies/FilterBar'
import Pagination from '@/components/common/Pagination'
import { Movie } from '@/types/movie'

function HeroBanner({ movies }: { movies: Movie[] }) {
  const [current, setCurrent] = useState(0)
  const navigate = useNavigate()
  const featured = movies.slice(0, 3)

  useEffect(() => {
    if (!featured.length) return
    const timer = setInterval(() => setCurrent((c) => (c + 1) % featured.length), 5000)
    return () => clearInterval(timer)
  }, [featured.length])

  if (!featured.length) return null

  const movie = featured[current]
  const banner = movie.images.find((img) => img.imageType === 'BANNER')

  return (
    <div className="relative h-72 md:h-96 overflow-hidden bg-gray-900">
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700"
        style={{ backgroundImage: banner ? `url(${banner.url})` : undefined }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark via-brand-dark/80 to-brand-dark/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent" />
      </div>

      <div className="relative h-full flex items-center px-8 md:px-16 max-w-7xl mx-auto">
        <div className="max-w-lg">
          <p className="text-brand-red text-sm font-medium uppercase tracking-wider mb-2">Featured</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">{movie.title}</h2>
          <div className="flex items-center gap-3 mb-4 text-sm text-gray-300">
            <span className="text-yellow-400 font-semibold">★ {movie.rating.toFixed(1)}</span>
            <span>{movie.durationMinutes} min</span>
            <div className="flex gap-1">
              {movie.genres.slice(0, 2).map((g) => (
                <span key={g.id} className="bg-white/10 text-white px-2 py-0.5 rounded text-xs">{g.name}</span>
              ))}
            </div>
          </div>
          <button
            onClick={() => void navigate(`/movies/${movie.id}`)}
            className="bg-brand-red text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-red-700 transition-colors"
          >
            Book Now
          </button>
        </div>
      </div>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {featured.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`w-2 h-2 rounded-full transition-all ${idx === current ? 'bg-brand-red w-6' : 'bg-gray-500'}`}
          />
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  const [page, setPage] = useState(1)
  const [languageId, setLanguageId] = useState<number | undefined>()
  const [genreId, setGenreId] = useState<number | undefined>()

  const { data, isLoading } = useMovies({ languageId: languageId, genreId: genreId, page, pageSize: 12 })

  const totalPages = data ? Math.ceil(data.totalCount / 12) : 1

  return (
    <div>
      <HeroBanner movies={data?.movies ?? []} />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <FilterBar
          selectedLanguage={languageId}
          selectedGenre={genreId}
          onLanguageChange={(id) => { setLanguageId(id); setPage(1) }}
          onGenreChange={(id) => { setGenreId(id); setPage(1) }}
        />

        <MovieGrid movies={data?.movies ?? []} isLoading={isLoading} />

        {!isLoading && (
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        )}
      </div>
    </div>
  )
}
