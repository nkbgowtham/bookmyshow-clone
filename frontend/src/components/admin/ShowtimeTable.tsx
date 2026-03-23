import { Showtime } from '@/types/showtime'

interface Props {
  showtimes: Showtime[]
  onEdit: (showtime: Showtime) => void
}

export default function ShowtimeTable({ showtimes, onEdit }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-700 text-gray-400 text-left">
            <th className="pb-3 pr-4">Movie</th>
            <th className="pb-3 pr-4">Theatre</th>
            <th className="pb-3 pr-4">Screen</th>
            <th className="pb-3 pr-4">Start</th>
            <th className="pb-3 pr-4">End</th>
            <th className="pb-3 pr-4">Price</th>
            <th className="pb-3 pr-4">Active</th>
            <th className="pb-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {showtimes.map((st) => (
            <tr key={st.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
              <td className="py-3 pr-4 text-white font-medium">{st.movie.title}</td>
              <td className="py-3 pr-4 text-gray-300">{st.theatre.name}</td>
              <td className="py-3 pr-4 text-gray-300">{st.screen.name}</td>
              <td className="py-3 pr-4 text-gray-300">
                {new Date(st.startTime).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
              </td>
              <td className="py-3 pr-4 text-gray-300">
                {new Date(st.endTime).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
              </td>
              <td className="py-3 pr-4 text-white">₹{st.basePrice}</td>
              <td className="py-3 pr-4">
                <span className={`px-2 py-0.5 rounded-full text-xs ${st.isActive ? 'bg-green-900 text-green-400' : 'bg-gray-700 text-gray-400'}`}>
                  {st.isActive ? 'Active' : 'Off'}
                </span>
              </td>
              <td className="py-3">
                <button
                  onClick={() => onEdit(st)}
                  className="text-xs text-blue-400 hover:text-blue-300 border border-blue-800 px-2 py-1 rounded transition-colors"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
