export default function SeatLegend() {
  const items = [
    { label: 'Available', className: 'border-gray-400 text-gray-400' },
    { label: 'Selected', className: 'border-blue-400 bg-blue-600 text-white' },
    { label: 'Locked', className: 'border-yellow-600 bg-yellow-900/50 text-yellow-600' },
    { label: 'Booked', className: 'border-gray-700 bg-gray-700 text-gray-600' },
  ]
  return (
    <div className="flex flex-wrap gap-4 items-center py-3">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <div className={`w-6 h-5 border rounded-sm ${item.className}`} />
          <span className="text-gray-400 text-xs">{item.label}</span>
        </div>
      ))}
    </div>
  )
}
