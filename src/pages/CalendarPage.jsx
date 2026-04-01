import { useState, useEffect } from 'react'
import PageLayout from '../components/layout/PageLayout'
import MonthCalendar from '../components/calendar/MonthCalendar'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { requestNotificationPermission, checkAndFireReminders } from '../utils/notifications'

export default function CalendarPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cycles, setCycles] = useState([])
  const [logs, setLogs] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: cyclesData }, { data: logsData }, { data: profileData }] = await Promise.all([
        supabase.from('cycles').select('*').eq('user_id', user.id).order('start_date', { ascending: false }),
        supabase.from('daily_logs').select('log_date').eq('user_id', user.id),
        supabase.from('profiles').select('*').eq('id', user.id).single(),
      ])
      setCycles(cyclesData || [])
      setLogs(logsData || [])
      setProfile(profileData)
      setLoading(false)

      await requestNotificationPermission()
      checkAndFireReminders({ cycles: cyclesData || [], profile: profileData })
    }
    load()
  }, [user.id])

  if (loading) {
    return (
      <PageLayout title="🌸 Bloom">
        <div className="text-center text-gray-400 mt-10">Loading...</div>
      </PageLayout>
    )
  }

  return (
    <PageLayout title="🌸 Bloom">
      {cycles.length === 0 && (
        <div className="bg-white rounded-2xl p-6 text-center mb-4 shadow-sm border border-brand-100">
          <div className="text-3xl mb-2">👆</div>
          <p className="text-gray-500 text-sm font-medium">Tap any day to log your first period</p>
        </div>
      )}
      <MonthCalendar
        cycles={cycles}
        logs={logs}
        defaultCycleLength={profile?.default_cycle_length || 28}
        onDayClick={(dateStr) => navigate(`/log?date=${dateStr}`)}
      />
    </PageLayout>
  )
}
