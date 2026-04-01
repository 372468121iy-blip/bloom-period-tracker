import { describe, it, expect } from 'vitest'
import { predictNextPeriod, getOvulationDay, getFertileWindow, getDayStatus } from '../utils/cycleCalculator'

describe('predictNextPeriod', () => {
  it('returns null when no cycles', () => {
    expect(predictNextPeriod([], 28)).toBeNull()
  })

  it('falls back to defaultCycleLength when only 1 cycle', () => {
    // 2026-01-01 + 28 days = 2026-01-29
    expect(predictNextPeriod([{ start_date: '2026-01-01' }], 28)).toBe('2026-01-29')
  })

  it('predicts based on average of two cycles', () => {
    const cycles = [
      { start_date: '2026-02-01' },
      { start_date: '2026-01-02' },
    ]
    // interval = 30 days → next = 2026-02-01 + 30 = 2026-03-03
    expect(predictNextPeriod(cycles, 28)).toBe('2026-03-03')
  })
})

describe('getOvulationDay', () => {
  it('returns 14 days before predicted next period', () => {
    expect(getOvulationDay('2026-03-28')).toBe('2026-03-14')
  })

  it('returns null when no next period', () => {
    expect(getOvulationDay(null)).toBeNull()
  })
})

describe('getFertileWindow', () => {
  it('returns 5 days before ovulation to 1 day after', () => {
    const { start, end } = getFertileWindow('2026-03-14')
    expect(start).toBe('2026-03-09')
    expect(end).toBe('2026-03-15')
  })

  it('returns null when no ovulation day', () => {
    expect(getFertileWindow(null)).toBeNull()
  })
})

describe('getDayStatus', () => {
  it('returns "period" for days within a logged cycle', () => {
    const cycles = [{ start_date: '2026-03-01', end_date: '2026-03-05' }]
    expect(getDayStatus('2026-03-03', cycles, null, null)).toBe('period')
  })

  it('returns "ovulation" for the ovulation day', () => {
    expect(getDayStatus('2026-03-14', [], '2026-03-14', { start: '2026-03-09', end: '2026-03-15' })).toBe('ovulation')
  })

  it('returns "fertile" for fertile window days (non-ovulation)', () => {
    expect(getDayStatus('2026-03-10', [], '2026-03-14', { start: '2026-03-09', end: '2026-03-15' })).toBe('fertile')
  })

  it('returns "safe" for days outside all windows', () => {
    expect(getDayStatus('2026-03-20', [], '2026-03-14', { start: '2026-03-09', end: '2026-03-15' })).toBe('safe')
  })
})
