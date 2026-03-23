import { Movie } from '@/types/movie'
import MovieCard from './MovieCard'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'

interface Props {
  movies: Movie[]
  isLoading?: boolean
}

export default function MovieGrid({ movies, isLoading }: Props) {
  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-20" />
  }

  if (!movies.length) {
    return (
      <EmptyState
        title="No movies found"
        description="Try adjusting your filters or check back later."
      />
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  )
}
