import { useState } from 'react'
import {
  startOfMonth, endOfMonth, eachDayOfInterval,
  format, addMonths, subMonths, getDay
} from 'date-fns'
import DayCell from './DayCell'
import { getDayStatus, predictNextPeriod, getOvulationDay, getFertileWindow } from '../../utils/cycleCalculator'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function MonthCalendar({ cycles, logs, defaultCycleLength = 28, onDayClick }) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPadding = getDay(monthStart)

  const nextPeriod = predictNextPeriod(cycles, defaultCycleLength)
  const ovulationDay = getOvulationDay(nextPeriod)
  const fertileWindow = getFertileWindow(ovulationDay)

  const logDates = new Set((logs || []).map(l => l.log_date))

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const daysUntilNext = nextPeriod
    ? Math.max(0, Math.ceil((new Date(nextPeriod + 'T00:00:00') - today) / (1000 * 60 * 60 * 24)))
    : null

  return (
    <div>
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCurrentMonth(m => subMonths(m, 1))}
          className="p-2 rounded-full hover:bg-brand-100 text-brand-500 text-xl"
        >
          ‹
        </button>
        <h2 className="text-lg font-bold text-brand-700">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <button
          onClick={() => setCurrentMonth(m => addMonths(m, 1))}
          className="p-2 rounded-full hover:bg-brand-100 text-brand-500 text-xl"
        >
          ›
        </button>
      </div>

      {/* Countdown banner */}
      {daysUntilNext !== null && (
        <div className="bg-brand-100 rounded-xl p-3 mb-4 text-center text-brand-700 text-sm font-medium">
          {daysUntilNext === 0
            ? '🌸 Your period may start today'
            : <span>🌸 Next period in <strong>{daysUntilNext}</strong> day{daysUntilNext !== 1 ? 's' : ''}</span>
          }
        </div>
      )}

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAYS.map(d => (
          <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array(startPadding).fill(null).map((_, i) => <div key={`pad-${i}`} />)}
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const status = getDayStatus(dateStr, cycles || [], ovulationDay, fertileWindow)
          return (
            <DayCell
              key={dateStr}
              date={day}
              status={status}
              hasLog={logDates.has(dateStr)}
              onClick={onDayClick}
            />
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-5 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-brand-500 inline-block" /> Period
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-purple-500 inline-block" /> Ovulation
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-200 inline-block" /> Fertile
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-brand-400 inline-block" /> Has log
        </span>
      </div>
    </div>
  )
}
