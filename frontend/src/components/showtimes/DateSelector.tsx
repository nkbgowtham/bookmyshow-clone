interface Props {
  selectedDate: string
  onDateChange: (date: string) => void
}

export default function DateSelector({ selectedDate, onDateChange }: Props) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  })

  const fmt = (d: Date) => d.toISOString().split('T')[0]
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {days.map((d, idx) => {
        const dateStr = fmt(d)
        const isSelected = dateStr === selectedDate
        return (
          <button
            key={dateStr}
            onClick={() => onDateChange(dateStr)}
            className={`shrink-0 flex flex-col items-center px-4 py-2 rounded-xl border transition-all ${
              isSelected
                ? 'bg-brand-red border-brand-red text-white'
                : 'border-gray-700 text-gray-300 hover:border-gray-500'
            }`}
          >
            <span className="text-xs font-medium">{idx === 0 ? 'Today' : dayNames[d.getDay()]}</span>
            <span className="text-lg font-bold">{d.getDate()}</span>
            <span className="text-xs">{monthNames[d.getMonth()]}</span>
          </button>
        )
      })}
    </div>
  )
}
