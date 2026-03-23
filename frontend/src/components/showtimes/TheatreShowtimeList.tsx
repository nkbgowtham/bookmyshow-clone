import { Showtime } from '@/types/showtime'
import { mockTheatres } from '@/mocks'
import TheatreShowtimeCard from './TheatreShowtimeCard'
import EmptyState from '@/components/common/EmptyState'

interface Props {
  showtimes: Showtime[]
  movieId: number
}

export default function TheatreShowtimeList({ showtimes, movieId }: Props) {
  if (!showtimes.length) {
    return (
      <EmptyState
        icon="🎭"
        title="No showtimes available"
        description="Try selecting a different date or check back later."
      />
    )
  }

  // Group showtimes by theatre
  const grouped = showtimes.reduce<Record<number, { name: string; address: string; showtimes: Showtime[] }>>(
    (acc, st) => {
      const theatreId = st.theatre.id
      if (!acc[theatreId]) {
        const theatre = mockTheatres.find((t) => t.id === theatreId)
        acc[theatreId] = {
          name: st.theatre.name,
          address: theatre?.address ?? '',
          showtimes: [],
        }
      }
      acc[theatreId].showtimes.push(st)
      return acc
    },
    {}
  )

  return (
    <div className="flex flex-col gap-4">
      {Object.entries(grouped).map(([theatreIdStr, data]) => (
        <TheatreShowtimeCard
          key={theatreIdStr}
          theatreId={Number(theatreIdStr)}
          theatreName={data.name}
          theatreAddress={data.address}
          showtimes={data.showtimes}
          movieId={movieId}
        />
      ))}
    </div>
  )
}
