import { useState, type FormEvent } from 'react'
import { Theatre, Screen } from '@/types/theatre'
import { useScreens } from '@/hooks/useTheatres'
import { useCreateScreen, useSeatTemplates } from '@/hooks/useAdminTheatres'
import LoadingSpinner from '@/components/common/LoadingSpinner'

interface Props {
  theatre: Theatre
  onClose: () => void
}

export default function ScreensPanel({ theatre, onClose }: Props) {
  const { data: screens, isLoading } = useScreens(theatre.id)
  const { data: templates } = useSeatTemplates()
  const createScreen = useCreateScreen()
  const [screenName, setScreenName] = useState('')
  const [templateId, setTemplateId] = useState<number>(1)

  const handleAddScreen = (e: FormEvent) => {
    e.preventDefault()
    createScreen.mutate(
      { theatreId: theatre.id, name: screenName, seatTemplateId: templateId },
      { onSuccess: () => setScreenName('') }
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-white font-semibold">Screens — {theatre.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">&times;</button>
        </div>

        <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
          {isLoading && <LoadingSpinner />}

          {screens && screens.length > 0 ? (
            <div className="space-y-2">
              {screens.map((screen: Screen) => (
                <div key={screen.id} className="bg-gray-700 rounded-lg p-3 flex justify-between items-center">
                  <div>
                    <p className="text-white text-sm font-medium">{screen.name}</p>
                    <p className="text-gray-400 text-xs">{screen.totalSeats} seats</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !isLoading && <p className="text-gray-400 text-sm">No screens yet.</p>
          )}

          <div className="border-t border-gray-700 pt-4">
            <h3 className="text-white text-sm font-semibold mb-3">Add Screen</h3>
            <form onSubmit={handleAddScreen} className="space-y-3">
              <input
                value={screenName}
                onChange={(e) => setScreenName(e.target.value)}
                placeholder="Screen name"
                required
                className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
              />
              <select
                value={templateId}
                onChange={(e) => setTemplateId(Number(e.target.value))}
                className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-brand-red text-sm"
              >
                {templates?.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} ({t.totalSeats} seats)</option>
                ))}
              </select>
              <button
                type="submit"
                disabled={createScreen.isPending}
                className="w-full bg-brand-red text-white py-2 rounded-lg text-sm hover:bg-red-700 transition-colors disabled:opacity-40"
              >
                {createScreen.isPending ? 'Adding...' : 'Add Screen'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
