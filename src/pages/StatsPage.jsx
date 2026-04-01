import { useState, useEffect } from 'react'
import { differenceInDays, parseISO } from 'date-fns'
import PageLayout from '../components/layout/PageLayout'
import CycleLengthChart from '../components/stats/CycleLengthChart'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { predictNextPeriod } from '../utils/cycleCalculator'

export default function StatsPage() {
  const { user } = useAuth()
  const [cycles, setCycles] = useState([])
  const [logs, setLogs] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: cyclesData }, { data: logsData }, { data: profileData }] = await Promise.all([
        supabase.from('cycles').select('*').eq('user_id', user.id).order('start_date', { ascending: false }),
        supabase.from('daily_logs').select('*').eq('user_id', user.id),
        supabase.from('profiles').select('default_cycle_length').eq('id', user.id).single(),
      ])
      setCycles(cyclesData || [])
      setLogs(logsData || [])
      setProfile(profileData)
      setLoading(false)
    }
    load()
  }, [user.id])

  const sorted = [...cycles].sort((a, b) => a.start_date.localeCompare(b.start_date))
  const cycleLengths = []
  for (let i = 1; i < sorted.length; i++) {
    const len = differenceInDays(parseISO(sorted[i].start_date), parseISO(sorted[i - 1].start_date))
    if (len > 0 && len < 90) cycleLengths.push(len)
  }
  const avgCycle = cycleLengths.length
    ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length)
    : profile?.default_cycle_length || 28

  const nextPeriod = predictNextPeriod(cycles, profile?.default_cycle_length || 28)

  const moodCounts = {}
  const symptomCounts = {}
  for (const log of logs) {
    if (log.mood) moodCounts[log.mood] = (moodCounts[log.mood] || 0) + 1
    for (const s of log.symptoms || []) {
      symptomCounts[s] = (symptomCounts[s] || 0) + 1
    }
  }
  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]
  const topSymptoms = Object.entries(symptomCounts).sort((a, b) => b[1] - a[1]).slice(0, 3)

  const MOOD_ICONS = { happy: '😊', calm: '😐', irritable: '😤', sad: '😢', exhausted: '😩' }

  if (loading) {
    return <PageLayout title="Stats"><div className="text-center text-gray-400 mt-10">Loading...</div></PageLayout>
  }

  return (
    <PageLayout title="Stats">
      <div className="space-y-4">
        {cycles.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-brand-100">
            <div className="text-4xl mb-3">📊</div>
            <p className="text-gray-500 text-sm">No data yet. Start logging to see your stats!</p>
          </div>
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-3 gap-3">
              <StatCard icon="🔄" label="Avg Cycle" value={`${avgCycle}d`} />
              <StatCard icon="📅" label="Cycles logged" value={cycles.length} />
              <StatCard icon="📝" label="Days logged" value={logs.length} />
            </div>

            {/* Cycle chart */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-brand-100">
              <h3 className="font-semibold text-gray-700 mb-3 text-sm">Cycle Length History</h3>
              <CycleLengthChart cycles={cycles} />
            </div>

            {/* Next period */}
            {nextPeriod && (
              <div className="bg-brand-50 rounded-2xl p-4 shadow-sm border border-brand-100">
                <h3 className="font-semibold text-gray-700 mb-1 text-sm">Next Period</h3>
                <p className="text-brand-600 font-bold text-lg">{nextPeriod}</p>
              </div>
            )}

            {/* Top mood */}
            {topMood && (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-brand-100">
                <h3 className="font-semibold text-gray-700 mb-2 text-sm">Most Frequent Mood</h3>
                <p className="text-2xl">
                  {MOOD_ICONS[topMood[0]] || '😊'}{' '}
                  <span className="text-base text-gray-600 capitalize">{topMood[0]}</span>
                  <span className="text-gray-400 text-sm ml-2">({topMood[1]}×)</span>
                </p>
              </div>
            )}

            {/* Top symptoms */}
            {topSymptoms.length > 0 && (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-brand-100">
                <h3 className="font-semibold text-gray-700 mb-3 text-sm">Common Symptoms</h3>
                <div className="space-y-2">
                  {topSymptoms.map(([s, count]) => (
                    <div key={s} className="flex items-center justify-between text-sm">
                      <span className="capitalize text-gray-600">{s}</span>
                      <span className="text-brand-500 font-semibold">{count}×</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </PageLayout>
  )
}

function StatCard({ icon, label, value }) {
  return (
    <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-brand-100">
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-xl font-bold text-brand-600">{value}</div>
      <div className="text-xs text-gray-400 mt-0.5">{label}</div>
    </div>
  )
}
