import { useState, useEffect, useRef } from 'react'
import PageLayout from '../components/layout/PageLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const SUGGESTIONS = [
  'Why are my cramps so bad?',
  'What does spotting between periods mean?',
  'How do I track ovulation naturally?',
  'What foods help with PMS?',
]

export default function ChatPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [hasKey, setHasKey] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    async function checkKey() {
      const { data } = await supabase
        .from('profiles')
        .select('has_ai_key')
        .eq('id', user.id)
        .single()
      setHasKey(data?.has_ai_key || false)
    }
    checkKey()
  }, [user.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(text) {
    const userMsg = text || input.trim()
    if (!userMsg) return
    setInput('')
    setError('')

    const newMessages = [...messages, { role: 'user', content: userMsg }]
    setMessages(newMessages)
    setLoading(true)

    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ messages: newMessages }),
      }
    )
    const data = await res.json()
    setLoading(false)
    if (data.error) {
      setError(data.error)
    } else {
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
    }
  }

  if (hasKey === null) {
    return (
      <PageLayout title="💬 AI Assistant">
        <div className="text-center text-gray-400 mt-10">Loading...</div>
      </PageLayout>
    )
  }

  if (!hasKey) {
    return (
      <PageLayout title="💬 AI Assistant">
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-brand-100 mt-4">
          <div className="text-4xl mb-4">🤖</div>
          <h3 className="font-semibold text-gray-700 text-lg mb-2">Set up your AI assistant</h3>
          <p className="text-gray-400 text-sm mb-6">
            Add your Claude or Gemini API key in Settings to start asking health questions.
          </p>
          <Button
            onClick={() => navigate('/settings')}
            className="bg-brand-500 hover:bg-brand-600 text-white rounded-xl"
          >
            Go to Settings →
          </Button>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout title="💬 AI Assistant">
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        {/* Messages area */}
        <div className="flex-1 overflow-y-auto space-y-3 pb-4">
          {messages.length === 0 && (
            <div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-brand-100 mb-4">
                <div className="text-3xl mb-2">🌸</div>
                <p className="text-gray-600 text-sm font-medium">Hi! I'm Bloom AI.</p>
                <p className="text-gray-400 text-sm mt-1">Ask me anything about your period, PMS, fertility, or hormonal health.</p>
              </div>
              <div className="space-y-2">
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="w-full text-left bg-brand-50 hover:bg-brand-100 text-brand-700 text-sm rounded-xl px-4 py-3 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                ${msg.role === 'user'
                  ? 'bg-brand-500 text-white rounded-br-sm'
                  : 'bg-white border border-brand-100 text-gray-700 rounded-bl-sm shadow-sm'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-brand-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-600 text-sm">
              {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div className="flex gap-2 pt-2 border-t border-brand-100">
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Ask about your health..."
            className="flex-1 rounded-xl"
            disabled={loading}
          />
          <Button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="bg-brand-500 hover:bg-brand-600 text-white rounded-xl px-4"
          >
            Send
          </Button>
        </div>
      </div>
    </PageLayout>
  )
}
