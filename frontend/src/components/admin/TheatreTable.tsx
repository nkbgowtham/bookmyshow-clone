import { Theatre } from '@/types/theatre'

interface Props {
  theatres: Theatre[]
  onEdit: (theatre: Theatre) => void
  onManageScreens: (theatre: Theatre) => void
}

export default function TheatreTable({ theatres, onEdit, onManageScreens }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-700 text-gray-400 text-left">
            <th className="pb-3 pr-4">ID</th>
            <th className="pb-3 pr-4">Name</th>
            <th className="pb-3 pr-4">City</th>
            <th className="pb-3 pr-4">Screens</th>
            <th className="pb-3 pr-4">Active</th>
            <th className="pb-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {theatres.map((theatre) => (
            <tr key={theatre.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
              <td className="py-3 pr-4 text-gray-400">{theatre.id}</td>
              <td className="py-3 pr-4 text-white font-medium">{theatre.name}</td>
              <td className="py-3 pr-4 text-gray-300">{theatre.city.name}</td>
              <td className="py-3 pr-4 text-gray-300">{theatre.screens?.length ?? 0}</td>
              <td className="py-3 pr-4">
                <span
                  className={`px-2 py-0.5 rounded-full text-xs ${
                    theatre.isActive ? 'bg-green-900 text-green-400' : 'bg-gray-700 text-gray-400'
                  }`}
                >
                  {theatre.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="py-3 flex gap-2">
                <button
                  onClick={() => onEdit(theatre)}
                  className="text-xs text-blue-400 hover:text-blue-300 border border-blue-800 px-2 py-1 rounded transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => onManageScreens(theatre)}
                  className="text-xs text-purple-400 hover:text-purple-300 border border-purple-800 px-2 py-1 rounded transition-colors"
                >
                  Screens
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
