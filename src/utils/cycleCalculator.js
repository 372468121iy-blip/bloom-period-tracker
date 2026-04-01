import { parseISO, addDays, subDays, differenceInDays, format, isWithinInterval } from 'date-fns'

/**
 * Predict next period start date from cycle history.
 * Falls back to defaultCycleLength if only 1 record.
 * Returns ISO date string or null if no records.
 */
export function predictNextPeriod(cycles, defaultCycleLength) {
  if (!cycles || cycles.length === 0) return null

  const sorted = [...cycles].sort((a, b) => b.start_date.localeCompare(a.start_date))

  if (sorted.length === 1) {
    return format(addDays(parseISO(sorted[0].start_date), defaultCycleLength), 'yyyy-MM-dd')
  }

  const intervals = []
  for (let i = 0; i < sorted.length - 1; i++) {
    const diff = differenceInDays(
      parseISO(sorted[i].start_date),
      parseISO(sorted[i + 1].start_date)
    )
    if (diff > 0 && diff < 90) intervals.push(diff)
  }

  if (intervals.length === 0) {
    return format(addDays(parseISO(sorted[0].start_date), defaultCycleLength), 'yyyy-MM-dd')
  }

  const avgCycle = Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length)
  return format(addDays(parseISO(sorted[0].start_date), avgCycle), 'yyyy-MM-dd')
}

/** Returns ISO date string for predicted ovulation day (next period - 14). */
export function getOvulationDay(nextPeriodDate) {
  if (!nextPeriodDate) return null
  return format(subDays(parseISO(nextPeriodDate), 14), 'yyyy-MM-dd')
}

/** Returns { start, end } ISO date strings for the fertile window (ovulation -5 to +1). */
export function getFertileWindow(ovulationDate) {
  if (!ovulationDate) return null
  const ov = parseISO(ovulationDate)
  return {
    start: format(subDays(ov, 5), 'yyyy-MM-dd'),
    end: format(addDays(ov, 1), 'yyyy-MM-dd'),
  }
}

/**
 * Returns calendar day status for color coding.
 * Priority: period > ovulation > fertile > safe
 */
export function getDayStatus(dateStr, cycles, ovulationDay, fertileWindow) {
  const date = parseISO(dateStr)

  for (const cycle of cycles) {
    if (!cycle.end_date) continue
    if (isWithinInterval(date, {
      start: parseISO(cycle.start_date),
      end: parseISO(cycle.end_date),
    })) {
      return 'period'
    }
  }

  if (ovulationDay && dateStr === ovulationDay) return 'ovulation'

  if (fertileWindow && isWithinInterval(date, {
    start: parseISO(fertileWindow.start),
    end: parseISO(fertileWindow.end),
  })) {
    return 'fertile'
  }

  return 'safe'
}
