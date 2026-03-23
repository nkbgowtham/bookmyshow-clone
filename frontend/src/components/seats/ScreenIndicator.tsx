export default function ScreenIndicator() {
  return (
    <div className="flex flex-col items-center my-6">
      <div className="w-3/4 h-2 bg-gradient-to-r from-transparent via-gray-400 to-transparent rounded-full" />
      <p className="text-gray-500 text-xs mt-2 uppercase tracking-widest">All eyes this way please</p>
      <div className="w-1/2 h-1 bg-gradient-to-r from-transparent via-gray-600 to-transparent rounded-full mt-1 opacity-50" />
    </div>
  )
}
