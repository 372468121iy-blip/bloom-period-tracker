import { useState, useEffect } from 'react'
import PageLayout from '../components/layout/PageLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const PROVIDERS = [
  { id: 'claude',  label: 'Claude (Anthropic)', placeholder: 'sk-ant-...' },
  { id: 'gemini',  label: 'Gemini (Google)',     placeholder: 'AIza...' },
]

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const [profile, setProfile] = useState(null)
  const [nickname, setNickname] = useState('')
  const [cycleLen, setCycleLen] = useState(28)
  const [periodLen, setPeriodLen] = useState(5)
  const [notifyDays, setNotifyDays] = useState(2)
  const [notifyOvulation, setNotifyOvulation] = useState(true)
  const [aiProvider, setAiProvider] = useState('claude')
  const [apiKey, setApiKey] = useState('')
  const [hasKey, setHasKey] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savingKey, setSavingKey] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      if (data) {
        setProfile(data)
        setNickname(data.nickname || '')
        setCycleLen(data.default_cycle_length || 28)
        setPeriodLen(data.default_period_length || 5)
        setNotifyDays(data.notify_days_before ?? 2)
        setNotifyOvulation(data.notify_ovulation ?? true)
        setAiProvider(data.ai_provider || 'claude')
        setHasKey(data.has_ai_key || false)
      }
    }
    load()
  }, [user.id])

  async function handleSaveProfile() {
    setSaving(true)
    setError('')
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      nickname,
      default_cycle_length: cycleLen,
      default_period_length: periodLen,
      notify_days_before: notifyDays,
      notify_ovulation: notifyOvulation,
      ai_provider: aiProvider,
    }, { onConflict: 'id' })
    if (error) setError('Save failed. Please try again.')
    else setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleSaveApiKey() {
    if (!apiKey.trim()) return
    setSavingKey(true)
    setError('')
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/save-api-key`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ provider: aiProvider, apiKey }),
      }
    )
    if (res.ok) {
      setHasKey(true)
      setApiKey('')
    } else {
      const body = await res.json().catch(() => ({}))
      setError(body.error || 'Failed to save API key.')
    }
    setSavingKey(false)
  }

  return (
    <PageLayout title="Settings">
      <div className="space-y-4 pb-4">

        {/* Profile */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-brand-100">
          <h3 className="font-semibold text-gray-700 mb-4">Profile</h3>
          <div className="space-y-3">
            <div>
              <Label htmlFor="nickname">Nickname</Label>
              <Input id="nickname" value={nickname} onChange={e => setNickname(e.target.value)} placeholder="Your name" className="mt-1" />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <Label>Cycle length (days)</Label>
                <Input type="number" min={21} max={45} value={cycleLen} onChange={e => setCycleLen(+e.target.value)} className="mt-1" />
              </div>
              <div className="flex-1">
                <Label>Period length (days)</Label>
                <Input type="number" min={2} max={10} value={periodLen} onChange={e => setPeriodLen(+e.target.value)} className="mt-1" />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-brand-100">
          <h3 className="font-semibold text-gray-700 mb-4">🔔 Reminders</h3>
          <div className="space-y-3">
            <div>
              <Label>Notify me X days before period</Label>
              <Input type="number" min={0} max={7} value={notifyDays} onChange={e => setNotifyDays(+e.target.value)} className="mt-1 w-24" />
            </div>
            <div className="flex items-center justify-between">
              <Label>Ovulation reminder</Label>
              <button
                onClick={() => setNotifyOvulation(v => !v)}
                className={`w-12 h-6 rounded-full transition-colors relative ${notifyOvulation ? 'bg-brand-500' : 'bg-gray-200'}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${notifyOvulation ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* AI API Key */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-brand-100">
          <h3 className="font-semibold text-gray-700 mb-1">🤖 AI Assistant</h3>
          <p className="text-xs text-gray-400 mb-4">Your key is encrypted and only used to answer your questions.</p>
          <div className="space-y-3">
            <div>
              <Label>AI Provider</Label>
              <div className="flex gap-2 mt-1">
                {PROVIDERS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setAiProvider(p.id)}
                    className={`flex-1 py-2 px-3 rounded-xl border-2 text-sm transition-all
                      ${aiProvider === p.id
                        ? 'border-brand-400 bg-brand-50 text-brand-600 font-medium'
                        : 'border-gray-200 text-gray-500 hover:border-brand-200'
                      }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            {hasKey && (
              <div className="flex items-center gap-2 text-green-600 text-sm">
                <span>✓</span>
                <span>API key saved</span>
              </div>
            )}
            <div>
              <Label>
                {hasKey ? 'Replace API key' : 'Enter API key'}
              </Label>
              <Input
                type="password"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder={PROVIDERS.find(p => p.id === aiProvider)?.placeholder}
                className="mt-1"
              />
            </div>
            <Button
              onClick={handleSaveApiKey}
              disabled={!apiKey.trim() || savingKey}
              variant="outline"
              className="w-full border-brand-200 text-brand-600 hover:bg-brand-50"
            >
              {savingKey ? 'Saving...' : 'Save API Key'}
            </Button>
          </div>
        </div>

        {/* Error */}
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        {/* Save profile */}
        <Button
          onClick={handleSaveProfile}
          disabled={saving || saved}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white rounded-xl h-12 text-base"
        >
          {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Settings'}
        </Button>

        {/* Sign out */}
        <button
          onClick={signOut}
          className="w-full py-3 text-gray-400 hover:text-red-400 text-sm transition-colors"
        >
          Sign out
        </button>

        <p className="text-center text-xs text-gray-300 pb-2">{user.email}</p>
      </div>
    </PageLayout>
  )
}
