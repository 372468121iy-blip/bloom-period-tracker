import { addDays, subDays, parseISO, format } from 'date-fns'
import { predictNextPeriod, getOvulationDay } from './cycleCalculator'

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const permission = await Notification.requestPermission()
  return permission === 'granted'
}

function fireNotification(title, body) {
  if (Notification.permission !== 'granted') return
  new Notification(title, {
    body,
    icon: '/bloom-icon.png',
    badge: '/bloom-icon.png',
    tag: title,
  })
}

export function checkAndFireReminders({ cycles, profile }) {
  if (Notification.permission !== 'granted') return
  if (!cycles || cycles.length === 0) return

  const defaultCycleLength = profile?.default_cycle_length || 28
  const notifyDays = profile?.notify_days_before ?? 2
  const notifyOvulation = profile?.notify_ovulation ?? true

  const nextPeriod = predictNextPeriod(cycles, defaultCycleLength)
  const today = format(new Date(), 'yyyy-MM-dd')

  if (nextPeriod && notifyDays > 0) {
    const reminderDate = format(subDays(parseISO(nextPeriod), notifyDays), 'yyyy-MM-dd')
    if (today === reminderDate) {
      fireNotification(
        '🌸 Period reminder',
        `Your period is expected in ${notifyDays} day${notifyDays !== 1 ? 's' : ''}.`
      )
    }
    if (today === nextPeriod) {
      fireNotification('🌸 Period day', 'Your period may start today. Take care!')
    }
  }

  if (notifyOvulation) {
    const ovulationDay = getOvulationDay(nextPeriod)
    if (today === ovulationDay) {
      fireNotification('🥚 Ovulation day', 'Today is your estimated ovulation day.')
    }
  }
}
