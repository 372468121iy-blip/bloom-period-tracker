import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { format } from 'date-fns'
import PageLayout from '../components/layout/PageLayout'
import SymptomPicker from '../components/log/SymptomPicker'
import MoodPicker from '../components/log/MoodPicker'
import { Button } from '@/components/ui/button'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function LogPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const today = format(new Date(), 'yyyy-MM-dd')
  const dateStr = searchParams.get('date') || today

  const [isPeriodDay, setIsPeriodDay] = useState(false)
  const [symptoms, setSymptoms] = useState([])
  const [mood, setMood] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setSaved(false)
    setError('')
    async function loadExisting() {
      const { data } = await supabase
        .from('daily_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('log_date', dateStr)
        .single()
      if (data) {
        setSymptoms(data.symptoms || [])
        setMood(data.mood || '')
        setNotes(data.notes || '')
      } else {
        setSymptoms([])
        setMood('')
        setNotes('')
      }
    }
    loadExisting()
  }, [dateStr, user.id])

  async function handleSave() {
    setSaving(true)
    setError('')

    const { error: logError } = await supabase.from('daily_logs').upsert({
      user_id: user.id,
      log_date: dateStr,
      symptoms,
      mood,
      notes,
    }, { onConflict: 'user_id,log_date' })

    if (logError) {
      setError('Failed to save. Please try again.')
      setSaving(false)
      return
    }

    if (isPeriodDay) {
      await supabase.from('cycles').upsert({
        user_id: user.id,
        start_date: dateStr,
      }, { onConflict: 'user_id,start_date' })
    }

    setSaving(false)
    setSaved(true)
  }

  const displayDate = format(new Date(dateStr + 'T00:00:00'), 'EEEE, MMMM d')

  return (
    <PageLayout title="Today's Log">
      <div className="space-y-4">
        {/* Date header */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-brand-100 text-center">
          <p className="text-brand-600 font-semibold text-lg">{displayDate}</p>
        </div>

        {/* Period toggle */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-brand-100">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-600">🩸 Period day?</span>
            <button
              onClick={() => setIsPeriodDay(v => !v)}
              className={`w-12 h-6 rounded-full transition-colors relative ${isPeriodDay ? 'bg-brand-500' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${isPeriodDay ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>

        {/* Symptoms */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-brand-100">
          <SymptomPicker selected={symptoms} onChange={setSymptoms} />
        </div>

        {/* Mood */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-brand-100">
          <MoodPicker selected={mood} onChange={setMood} />
        </div>

        {/* Notes */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-brand-100">
          <p className="text-sm font-semibold text-gray-600 mb-2">📝 Notes</p>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="How are you feeling today?"
            className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-brand-300"
          />
        </div>

        {/* Error */}
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        {/* Save button */}
        <Button
          onClick={handleSave}
          disabled={saving || saved}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white rounded-xl h-12 text-base"
        >
          {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Log'}
        </Button>
      </div>
    </PageLayout>
  )
}
