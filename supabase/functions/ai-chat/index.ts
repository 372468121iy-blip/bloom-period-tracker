import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const SYSTEM_PROMPT = `You are Bloom AI, a compassionate and knowledgeable health assistant specializing in menstrual health, reproductive wellness, and women's hormonal health. 

Guidelines:
- Answer questions about periods, PMS, PCOS, endometriosis, fertility, and related topics
- Be warm, empathetic, and non-judgmental
- Always recommend consulting a healthcare professional for medical concerns
- Keep answers clear, factual, and supportive
- Do NOT answer questions unrelated to women's health`

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16)
  }
  return bytes
}

async function decryptApiKey(stored: string): Promise<string> {
  const [ivHex, encHex] = stored.split(':')
  const encryptionKeyHex = Deno.env.get('API_KEY_ENCRYPTION_KEY')!
  const keyBytes = hexToBytes(encryptionKeyHex)
  const cryptoKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
  const iv = hexToBytes(ivHex)
  const enc = hexToBytes(encHex)
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, cryptoKey, enc)
  return new TextDecoder().decode(decrypted)
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders })

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    if (authError || !user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders })

    const { messages } = await req.json()
    if (!messages?.length) return new Response(JSON.stringify({ error: 'messages required' }), { status: 400, headers: corsHeaders })

    const { data: profile } = await supabase
      .from('profiles')
      .select('ai_provider, ai_api_key_encrypted')
      .eq('id', user.id)
      .single()

    if (!profile?.ai_api_key_encrypted) {
      return new Response(JSON.stringify({ error: 'No API key configured. Please add your key in Settings.' }), { status: 400, headers: corsHeaders })
    }

    const decryptedKey = await decryptApiKey(profile.ai_api_key_encrypted)
    const provider = profile.ai_provider || 'claude'

    let reply = ''

    if (provider === 'claude') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': decryptedKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          messages,
        }),
      })
      const data = await res.json()
      if (!res.ok) return new Response(JSON.stringify({ error: data.error?.message || 'Claude error' }), { status: 500, headers: corsHeaders })
      reply = data.content[0].text

    } else if (provider === 'gemini') {
      const geminiMessages = messages.map((m: { role: string; content: string }) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }))
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${decryptedKey}`,
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: geminiMessages,
          }),
        }
      )
      const data = await res.json()
      if (!res.ok) return new Response(JSON.stringify({ error: data.error?.message || 'Gemini error' }), { status: 500, headers: corsHeaders })
      reply = data.candidates[0].content.parts[0].text

    } else {
      return new Response(JSON.stringify({ error: 'Unknown provider' }), { status: 400, headers: corsHeaders })
    }

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: corsHeaders })
  }
})
