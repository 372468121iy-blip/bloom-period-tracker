import { format, isToday } from 'date-fns'

const STATUS_CLASSES = {
  period:    'bg-brand-500 text-white',
  ovulation: 'bg-purple-500 text-white',
  fertile:   'bg-red-200 text-red-800',
  safe:      'bg-white text-gray-700 hover:bg-brand-50',
}

export default function DayCell({ date, status, hasLog, onClick }) {
  const dateStr = format(date, 'yyyy-MM-dd')
  const today = isToday(date)

  return (
    <button
      onClick={() => onClick(dateStr)}
      className={`
        relative w-full aspect-square flex flex-col items-center justify-center
        rounded-xl text-sm font-medium transition-all hover:scale-105 active:scale-95
        ${STATUS_CLASSES[status] || STATUS_CLASSES.safe}
        ${today ? 'ring-2 ring-brand-500 ring-offset-1' : ''}
      `}
    >
      <span>{format(date, 'd')}</span>
      {hasLog && (
        <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-brand-400 opacity-80" />
      )}
    </button>
  )
}
