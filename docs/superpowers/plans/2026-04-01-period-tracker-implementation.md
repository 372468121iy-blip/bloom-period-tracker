# Period Tracker App — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-stack web period tracker app with React + Supabase, featuring a pink UI, period logging, symptom tracking, analytics, and an AI health assistant powered by user-supplied Claude/Gemini API keys.

**Architecture:** Single-page React app (Vite) with React Router for navigation and Supabase for auth + database. AI chat is proxied through a Supabase Edge Function that reads the user's encrypted API key server-side — the key is never exposed to the browser. All UI is in English with a soft pink Tailwind theme.

**Tech Stack:** React 18, Vite, React Router v6, Tailwind CSS, shadcn/ui, Supabase JS SDK, Recharts, Vitest, React Testing Library, Supabase Edge Functions (Deno/TypeScript)

**Spec:** `docs/superpowers/specs/2026-04-01-period-tracker-design.md`

---

## File Map

```
period/
├── .env.local                          # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── components.json                     # shadcn/ui config
├── src/
│   ├── main.jsx
│   ├── App.jsx                         # Router + AuthGuard
│   ├── lib/
│   │   └── supabase.js                 # Supabase client singleton
│   ├── context/
│   │   └── AuthContext.jsx             # useAuth hook + Provider
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── CalendarPage.jsx
│   │   ├── LogPage.jsx
│   │   ├── StatsPage.jsx
│   │   ├── ChatPage.jsx
│   │   └── SettingsPage.jsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── BottomNav.jsx           # 5-tab bottom nav
│   │   │   └── PageLayout.jsx          # Page wrapper with BottomNav
│   │   ├── calendar/
│   │   │   ├── MonthCalendar.jsx       # Full monthly grid
│   │   │   ├── DayCell.jsx             # Single day with color coding
│   │   │   └── DayLogModal.jsx         # Slide-up modal for a date
│   │   ├── log/
│   │   │   ├── SymptomPicker.jsx       # Icon grid, multi-select
│   │   │   └── MoodPicker.jsx          # Icon row, single-select
│   │   ├── chat/
│   │   │   ├── ChatBubble.jsx          # Message bubble
│   │   │   ├── ChatInput.jsx           # Input + send button
│   │   │   └── StarterPrompts.jsx      # Suggested questions
│   │   └── stats/
│   │       ├── CycleChart.jsx          # Line chart via Recharts
│   │       └── SymptomChart.jsx        # Pie chart via Recharts
│   └── utils/
│       └── cycleCalculator.js          # Pure prediction functions
├── src/test/
│   ├── setup.js
│   └── cycleCalculator.test.js
└── supabase/
    └── functions/
        ├── ai-chat/
        │   └── index.ts                # Proxy to Claude/Gemini
        └── save-api-key/
            └── index.ts                # Encrypt + store API key
```

---

## Phase 1 — Project Setup & Auth

### Task 1: Scaffold the project

**Files:**
- Create: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.jsx`

- [ ] **Step 1: Initialize Vite + React project**

Run in `C:\Users\Administrator\Desktop\period`:
```bash
npm create vite@latest . -- --template react
```
Answer prompts: framework = React, variant = JavaScript

- [ ] **Step 2: Install dependencies**

```bash
npm install
npm install react-router-dom @supabase/supabase-js recharts date-fns
npm install -D tailwindcss postcss autoprefixer vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 3: Initialize Tailwind CSS**

```bash
npx tailwindcss init -p
```

- [ ] **Step 4: Configure `tailwind.config.js`**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          300: '#f9a8d4',
          400: '#f472b6',
          500: '#ec4899',
          600: '#db2777',
          700: '#be185d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 5: Replace `src/index.css` with Tailwind directives**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-brand-50 text-gray-800 font-sans;
  }
}
```

- [ ] **Step 6: Configure Vitest in `vite.config.js`**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    globals: true,
  },
})
```

- [ ] **Step 7: Create test setup file**

Create `src/test/setup.js`:
```js
import '@testing-library/jest-dom'
```

- [ ] **Step 8: Verify project runs**

```bash
npm run dev
```
Expected: Vite dev server starts at `http://localhost:5173`

- [ ] **Step 9: Commit**

```bash
git init
git add .
git commit -m "feat: scaffold React + Vite + Tailwind project"
```

---

### Task 2: Install and configure shadcn/ui

**Files:**
- Create: `components.json`
- Modify: `src/main.jsx`

- [ ] **Step 1: Initialize shadcn/ui**

```bash
npx shadcn@latest init
```
Choose: Style = Default, Base color = Slate, CSS variables = yes

- [ ] **Step 2: Add core components**

```bash
npx shadcn@latest add button input label card dialog toast badge
```

- [ ] **Step 3: Update `src/main.jsx` to include CSS and Toaster**

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { Toaster } from './components/ui/toaster'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster />
  </React.StrictMode>
)
```

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add shadcn/ui components"
```

---

### Task 3: Supabase client + environment setup

**Files:**
- Create: `.env.local`, `src/lib/supabase.js`

- [ ] **Step 1: Create `.env.local`**

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> Get these from: Supabase dashboard → your project → Settings → API

- [ ] **Step 2: Create `src/lib/supabase.js`**

```js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Check .env.local')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

- [ ] **Step 3: Add `.env.local` to `.gitignore`**

Append to `.gitignore`:
```
.env.local
.env*.local
```

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add Supabase client configuration"
```

---

### Task 4: Set up Supabase database tables

**Files:** (SQL run in Supabase SQL Editor)

- [ ] **Step 1: Run table creation SQL in Supabase SQL Editor**

Open Supabase dashboard → SQL Editor → New query, paste and run:

```sql
-- profiles table
CREATE TABLE profiles (
  id                    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname              TEXT,
  avatar_url            TEXT,
  default_cycle_length  INT DEFAULT 28,
  default_period_length INT DEFAULT 5,
  notify_days_before    INT DEFAULT 2,
  notify_ovulation      BOOL DEFAULT true,
  ai_provider           TEXT DEFAULT 'claude',
  ai_api_key_encrypted  TEXT,   -- never returned to client; read only inside Edge Functions
  has_ai_key            BOOL DEFAULT false, -- safe boolean flag for client to check
  created_at            TIMESTAMPTZ DEFAULT now()
);

-- cycles table — UNIQUE(user_id, start_date) required for safe upsert in Log page
CREATE TABLE cycles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  start_date  DATE NOT NULL,
  end_date    DATE,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, start_date)
);

-- daily_logs table
CREATE TABLE daily_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  log_date    DATE NOT NULL,
  symptoms    TEXT[] DEFAULT '{}',
  mood        TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, log_date)
);
```

- [ ] **Step 2: Enable Row Level Security**

```sql
ALTER TABLE profiles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;
```

- [ ] **Step 3: Create RLS policies**

```sql
-- profiles
CREATE POLICY "profiles: select own"  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles: insert own"  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles: update own"  ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- cycles
CREATE POLICY "cycles: select own"  ON cycles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "cycles: insert own"  ON cycles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "cycles: update own"  ON cycles FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "cycles: delete own"  ON cycles FOR DELETE USING (auth.uid() = user_id);

-- daily_logs
CREATE POLICY "logs: select own"  ON daily_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "logs: insert own"  ON daily_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "logs: update own"  ON daily_logs FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "logs: delete own"  ON daily_logs FOR DELETE USING (auth.uid() = user_id);
```

- [ ] **Step 4: Create trigger to auto-create profile on sign up**

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

- [ ] **Step 5: Commit note**

```bash
git commit --allow-empty -m "feat: Supabase tables, RLS policies, and new-user trigger created"
```

---

### Task 5: Auth Context + Protected Routes

**Files:**
- Create: `src/context/AuthContext.jsx`, `src/App.jsx`

- [ ] **Step 1: Create `src/context/AuthContext.jsx`**

```jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signOut = () => supabase.auth.signOut()

  return (
    <AuthContext.Provider value={{ user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
```

- [ ] **Step 2: Create `src/App.jsx` with routing**

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CalendarPage from './pages/CalendarPage'
import LogPage from './pages/LogPage'
import StatsPage from './pages/StatsPage'
import ChatPage from './pages/ChatPage'
import SettingsPage from './pages/SettingsPage'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex h-screen items-center justify-center"><div className="text-brand-400 text-lg">Loading...</div></div>
  return user ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/calendar" replace /> : children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/calendar" replace />} />
          <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/calendar" element={<PrivateRoute><CalendarPage /></PrivateRoute>} />
          <Route path="/log"      element={<PrivateRoute><LogPage /></PrivateRoute>} />
          <Route path="/stats"    element={<PrivateRoute><StatsPage /></PrivateRoute>} />
          <Route path="/chat"     element={<PrivateRoute><ChatPage /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
```

- [ ] **Step 3: Create placeholder pages so the app can run**

Create each of these files with a minimal placeholder:

`src/pages/LoginPage.jsx`:
```jsx
export default function LoginPage() {
  return <div className="p-4">Login — coming soon</div>
}
```

Repeat the same pattern for: `RegisterPage.jsx`, `CalendarPage.jsx`, `LogPage.jsx`, `StatsPage.jsx`, `ChatPage.jsx`, `SettingsPage.jsx`

- [ ] **Step 4: Verify app loads without errors**

```bash
npm run dev
```
Expected: App loads, navigating to `/` redirects to `/login` (since not logged in)

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: auth context, protected routes, and page stubs"
```

---

### Task 6: Login & Register pages

**Files:**
- Modify: `src/pages/LoginPage.jsx`, `src/pages/RegisterPage.jsx`

- [ ] **Step 1: Build `src/pages/LoginPage.jsx`**

```jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
    } else {
      navigate('/calendar')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🌸</div>
          <h1 className="text-2xl font-bold text-brand-600">Bloom</h1>
          <p className="text-gray-500 text-sm mt-1">Your period, your story</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-1">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <Button type="submit" disabled={loading}
            className="w-full bg-brand-500 hover:bg-brand-600 text-white">
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500 space-y-2">
          <p><Link to="/register" className="text-brand-500 hover:underline">Create an account</Link></p>
          <p><button onClick={() => supabase.auth.resetPasswordForEmail(email)}
            className="text-brand-400 hover:underline text-xs">Forgot password?</button></p>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Build `src/pages/RegisterPage.jsx`**

```jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleRegister(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setError(error.message)
    } else {
      setSuccess(true)
    }
    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="text-4xl mb-4">📬</div>
          <h2 className="text-xl font-bold text-brand-600 mb-2">Check your email!</h2>
          <p className="text-gray-500 text-sm">We sent a confirmation link to <strong>{email}</strong>. Click it to activate your account.</p>
          <Link to="/login" className="mt-6 inline-block text-brand-500 hover:underline text-sm">Back to sign in</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🌸</div>
          <h1 className="text-2xl font-bold text-brand-600">Join Bloom</h1>
          <p className="text-gray-500 text-sm mt-1">Start tracking your cycle</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-1">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="At least 6 characters"
              value={password} onChange={e => setPassword(e.target.value)} minLength={6} required />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <Button type="submit" disabled={loading}
            className="w-full bg-brand-500 hover:bg-brand-600 text-white">
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Already have an account? <Link to="/login" className="text-brand-500 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Test login/register flow manually**

Run `npm run dev`, open browser, register with a test email, check email for confirmation link.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: login and register pages with Supabase Auth"
```

---

## Phase 2 — Calendar & Period Logging

### Task 7: Cycle prediction utility (TDD)

**Files:**
- Create: `src/utils/cycleCalculator.js`, `src/test/cycleCalculator.test.js`

- [ ] **Step 1: Write tests first**

Create `src/test/cycleCalculator.test.js`:
```js
import { describe, it, expect } from 'vitest'
import { predictNextPeriod, getOvulationDay, getFertileWindow, getDayStatus } from '../utils/cycleCalculator'

describe('predictNextPeriod', () => {
  it('returns null when no cycles', () => {
    expect(predictNextPeriod([], 28)).toBeNull()
  })

  it('falls back to defaultCycleLength when only 1 cycle', () => {
    // 1 cycle: 2026-01-01 + 28 days = 2026-01-29
    expect(predictNextPeriod([{ start_date: '2026-01-01' }], 28)).toBe('2026-01-29')
  })

  it('predicts based on average of two cycles', () => {
    const cycles = [
      { start_date: '2026-02-01' },
      { start_date: '2026-01-02' },
    ]
    // interval = 30 days → next = 2026-02-01 + 30 = 2026-03-03
    const result = predictNextPeriod(cycles, 28)
    expect(result).toBe('2026-03-03')
  })
})

describe('getOvulationDay', () => {
  it('returns 14 days before predicted next period', () => {
    expect(getOvulationDay('2026-03-28')).toBe('2026-03-14')
  })
})

describe('getFertileWindow', () => {
  it('returns 5 days before ovulation to 1 day after', () => {
    const { start, end } = getFertileWindow('2026-03-14')
    expect(start).toBe('2026-03-09')
    expect(end).toBe('2026-03-15')
  })
})

describe('getDayStatus', () => {
  it('returns "period" for days in cycles', () => {
    const cycles = [{ start_date: '2026-03-01', end_date: '2026-03-05' }]
    expect(getDayStatus('2026-03-03', cycles, null, null)).toBe('period')
  })

  it('returns "ovulation" for ovulation day', () => {
    expect(getDayStatus('2026-03-14', [], '2026-03-14', { start: '2026-03-09', end: '2026-03-15' })).toBe('ovulation')
  })

  it('returns "fertile" for fertile window (non-ovulation)', () => {
    expect(getDayStatus('2026-03-10', [], '2026-03-14', { start: '2026-03-09', end: '2026-03-15' })).toBe('fertile')
  })

  it('returns "safe" for days outside all windows', () => {
    expect(getDayStatus('2026-03-20', [], '2026-03-14', { start: '2026-03-09', end: '2026-03-15' })).toBe('safe')
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npx vitest run src/test/cycleCalculator.test.js
```
Expected: All tests FAIL (file doesn't exist yet)

- [ ] **Step 3: Implement `src/utils/cycleCalculator.js`**

```js
import { parseISO, addDays, subDays, differenceInDays, format, isWithinInterval } from 'date-fns'

/**
 * Predict next period start date from cycle history.
 * Returns ISO date string or null if insufficient data.
 */
export function predictNextPeriod(cycles, defaultCycleLength) {
  if (!cycles || cycles.length === 0) return null

  const sorted = [...cycles].sort((a, b) => b.start_date.localeCompare(a.start_date))

  // Fall back to default cycle length if only 1 record
  if (sorted.length === 1) {
    return format(addDays(parseISO(sorted[0].start_date), defaultCycleLength), 'yyyy-MM-dd')
  }

  const intervals = []
  for (let i = 0; i < sorted.length - 1; i++) {
    const diff = differenceInDays(parseISO(sorted[i].start_date), parseISO(sorted[i + 1].start_date))
    if (diff > 0 && diff < 90) intervals.push(diff)
  }
  if (intervals.length === 0) {
    return format(addDays(parseISO(sorted[0].start_date), defaultCycleLength), 'yyyy-MM-dd')
  }

  const avgCycle = Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length)
  const nextDate = addDays(parseISO(sorted[0].start_date), avgCycle)
  return format(nextDate, 'yyyy-MM-dd')
}

/** Returns ISO date string for predicted ovulation day (next period - 14). */
export function getOvulationDay(nextPeriodDate) {
  if (!nextPeriodDate) return null
  return format(subDays(parseISO(nextPeriodDate), 14), 'yyyy-MM-dd')
}

/** Returns { start, end } ISO date strings for the fertile window. */
export function getFertileWindow(ovulationDate) {
  if (!ovulationDate) return null
  const ov = parseISO(ovulationDate)
  return {
    start: format(subDays(ov, 5), 'yyyy-MM-dd'),
    end: format(addDays(ov, 1), 'yyyy-MM-dd'),
  }
}

/**
 * Returns day status for calendar coloring.
 * Priority: period > ovulation > fertile > safe
 */
export function getDayStatus(dateStr, cycles, ovulationDay, fertileWindow) {
  const date = parseISO(dateStr)

  for (const cycle of cycles) {
    if (!cycle.end_date) continue
    if (isWithinInterval(date, { start: parseISO(cycle.start_date), end: parseISO(cycle.end_date) })) {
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
```

- [ ] **Step 4: Run tests — verify they pass**

```bash
npx vitest run src/test/cycleCalculator.test.js
```
Expected: All 7 tests PASS

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: cycle prediction utilities with tests"
```

---

### Task 8: Layout shell — BottomNav + PageLayout

**Files:**
- Create: `src/components/layout/BottomNav.jsx`, `src/components/layout/PageLayout.jsx`

- [ ] **Step 1: Create `src/components/layout/BottomNav.jsx`**

```jsx
import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/calendar', icon: '🗓️', label: 'Calendar' },
  { to: '/log',      icon: '📝', label: 'Log' },
  { to: '/chat',     icon: '💬', label: 'Ask AI' },
  { to: '/stats',    icon: '📊', label: 'Stats' },
  { to: '/settings', icon: '⚙️', label: 'Settings' },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-brand-100 flex justify-around items-center h-16 z-50 max-w-lg mx-auto">
      {tabs.map(tab => (
        <NavLink key={tab.to} to={tab.to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors ${
              isActive ? 'text-brand-500' : 'text-gray-400 hover:text-brand-400'
            }`
          }>
          <span className="text-xl">{tab.icon}</span>
          <span className="text-xs font-medium">{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
```

- [ ] **Step 2: Create `src/components/layout/PageLayout.jsx`**

```jsx
import BottomNav from './BottomNav'

export default function PageLayout({ title, children }) {
  return (
    <div className="min-h-screen bg-brand-50 max-w-lg mx-auto relative">
      {title && (
        <header className="bg-white border-b border-brand-100 px-4 py-4 sticky top-0 z-40">
          <h1 className="text-xl font-bold text-brand-600">{title}</h1>
        </header>
      )}
      <main className="pb-20 px-4 pt-4">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
```

- [ ] **Step 3: Update `CalendarPage.jsx` to use layout**

```jsx
import PageLayout from '../components/layout/PageLayout'

export default function CalendarPage() {
  return (
    <PageLayout title="🌸 Bloom">
      <p className="text-gray-500">Calendar coming soon</p>
    </PageLayout>
  )
}
```

- [ ] **Step 4: Update all other placeholder pages to use `PageLayout`**

Apply the same pattern to `LogPage`, `StatsPage`, `ChatPage`, `SettingsPage`.

- [ ] **Step 5: Verify navigation works**

```bash
npm run dev
```
Expected: Bottom nav visible, clicking tabs navigates between pages

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: bottom nav and page layout shell"
```

---

### Task 9: Calendar page — month grid

**Files:**
- Create: `src/components/calendar/DayCell.jsx`, `src/components/calendar/MonthCalendar.jsx`
- Modify: `src/pages/CalendarPage.jsx`

- [ ] **Step 1: Create `src/components/calendar/DayCell.jsx`**

```jsx
import { format, isToday, parseISO } from 'date-fns'

const STATUS_CLASSES = {
  period:    'bg-brand-500 text-white',
  ovulation: 'bg-purple-500 text-white',
  fertile:   'bg-red-200 text-red-800',
  safe:      'bg-white text-gray-700',
}

export default function DayCell({ date, status, hasLog, onClick }) {
  const dateStr = format(date, 'yyyy-MM-dd')
  const today = isToday(date)

  return (
    <button
      onClick={() => onClick(dateStr)}
      className={`
        relative w-full aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-medium
        transition-all hover:scale-105 active:scale-95
        ${STATUS_CLASSES[status] || STATUS_CLASSES.safe}
        ${today ? 'ring-2 ring-brand-500 ring-offset-1' : ''}
      `}
    >
      <span>{format(date, 'd')}</span>
      {hasLog && (
        <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-brand-400" />
      )}
    </button>
  )
}
```

- [ ] **Step 2: Create `src/components/calendar/MonthCalendar.jsx`**

```jsx
import { useState } from 'react'
import { startOfMonth, endOfMonth, eachDayOfInterval, format, addMonths, subMonths, getDay } from 'date-fns'
import DayCell from './DayCell'
import { getDayStatus, predictNextPeriod, getOvulationDay, getFertileWindow } from '../../utils/cycleCalculator'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function MonthCalendar({ cycles, logs, onDayClick }) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPadding = getDay(monthStart)

  const nextPeriod = predictNextPeriod(cycles, 28)
  const ovulationDay = getOvulationDay(nextPeriod)
  const fertileWindow = getFertileWindow(ovulationDay)

  const logDates = new Set(logs.map(l => l.log_date))

  const daysUntilNext = nextPeriod
    ? Math.max(0, Math.ceil((new Date(nextPeriod) - new Date()) / (1000 * 60 * 60 * 24)))
    : null

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setCurrentMonth(m => subMonths(m, 1))}
          className="p-2 rounded-full hover:bg-brand-100 text-brand-500">‹</button>
        <h2 className="text-lg font-bold text-brand-700">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <button onClick={() => setCurrentMonth(m => addMonths(m, 1))}
          className="p-2 rounded-full hover:bg-brand-100 text-brand-500">›</button>
      </div>

      {/* Countdown banner */}
      {daysUntilNext !== null && (
        <div className="bg-brand-100 rounded-xl p-3 mb-4 text-center text-brand-700 text-sm">
          {daysUntilNext === 0
            ? '🌸 Your period may start today'
            : <span>🌸 Next period in <strong>{daysUntilNext}</strong> days</span>}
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
          const status = getDayStatus(dateStr, cycles, ovulationDay, fertileWindow)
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
      <div className="flex flex-wrap gap-3 mt-4 text-xs text-gray-500">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-brand-500 inline-block" /> Period</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-purple-500 inline-block" /> Ovulation</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-200 inline-block" /> Fertile</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-brand-400 inline-block" /> Has log</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Update `src/pages/CalendarPage.jsx`**

```jsx
import { useState, useEffect } from 'react'
import PageLayout from '../components/layout/PageLayout'
import MonthCalendar from '../components/calendar/MonthCalendar'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function CalendarPage() {
  const { user } = useAuth()
  const [cycles, setCycles] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: cyclesData }, { data: logsData }] = await Promise.all([
        supabase.from('cycles').select('*').eq('user_id', user.id).order('start_date', { ascending: false }),
        supabase.from('daily_logs').select('log_date').eq('user_id', user.id),
      ])
      setCycles(cyclesData || [])
      setLogs(logsData || [])
      setLoading(false)
    }
    load()
  }, [user.id])

  function handleDayClick(dateStr) {
    // Navigate to log page with selected date
    window.location.href = `/log?date=${dateStr}`
  }

  if (loading) return <PageLayout title="🌸 Bloom"><div className="text-center text-gray-400 mt-10">Loading...</div></PageLayout>

  return (
    <PageLayout title="🌸 Bloom">
      {cycles.length === 0 && (
        <div className="bg-white rounded-2xl p-6 text-center mb-4 shadow-sm">
          <div className="text-3xl mb-2">👆</div>
          <p className="text-gray-500 text-sm">Tap any day to log your first period</p>
        </div>
      )}
      <MonthCalendar cycles={cycles} logs={logs} onDayClick={handleDayClick} />
    </PageLayout>
  )
}
```

- [ ] **Step 4: Verify calendar renders**

```bash
npm run dev
```
Expected: Calendar page shows month grid with navigation arrows

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: calendar page with month grid and cycle color coding"
```

---

## Phase 3 — Today's Log Page

### Task 10: Symptom & Mood pickers

**Files:**
- Create: `src/components/log/SymptomPicker.jsx`, `src/components/log/MoodPicker.jsx`

- [ ] **Step 1: Create `src/components/log/SymptomPicker.jsx`**

```jsx
const SYMPTOMS = [
  { id: 'cramps',    label: 'Cramps',     icon: '🩸' },
  { id: 'headache',  label: 'Headache',   icon: '🤕' },
  { id: 'fatigue',   label: 'Fatigue',    icon: '😴' },
  { id: 'bloating',  label: 'Bloating',   icon: '🫃' },
  { id: 'backpain',  label: 'Back pain',  icon: '😣' },
  { id: 'nausea',    label: 'Nausea',     icon: '🤢' },
  { id: 'tenderness',label: 'Tenderness', icon: '💗' },
  { id: 'moodswings',label: 'Mood swings',icon: '🌊' },
]

export default function SymptomPicker({ selected, onChange }) {
  function toggle(id) {
    onChange(selected.includes(id)
      ? selected.filter(s => s !== id)
      : [...selected, id])
  }

  return (
    <div>
      <p className="text-sm font-semibold text-gray-600 mb-2">Symptoms</p>
      <div className="grid grid-cols-4 gap-2">
        {SYMPTOMS.map(s => (
          <button key={s.id} onClick={() => toggle(s.id)}
            className={`flex flex-col items-center p-2 rounded-xl border-2 transition-all text-xs
              ${selected.includes(s.id)
                ? 'border-brand-400 bg-brand-50 text-brand-600'
                : 'border-gray-100 bg-white text-gray-500'}`}>
            <span className="text-2xl">{s.icon}</span>
            <span className="mt-1 leading-tight text-center">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/components/log/MoodPicker.jsx`**

```jsx
const MOODS = [
  { id: 'happy',     label: 'Happy',     icon: '😊' },
  { id: 'calm',      label: 'Calm',      icon: '😐' },
  { id: 'irritable', label: 'Irritable', icon: '😤' },
  { id: 'sad',       label: 'Sad',       icon: '😢' },
  { id: 'exhausted', label: 'Exhausted', icon: '😩' },
]

export default function MoodPicker({ selected, onChange }) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-600 mb-2">Mood</p>
      <div className="flex gap-2 flex-wrap">
        {MOODS.map(m => (
          <button key={m.id} onClick={() => onChange(m.id)}
            className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all flex-1 min-w-[60px]
              ${selected === m.id
                ? 'border-brand-400 bg-brand-50 text-brand-600'
                : 'border-gray-100 bg-white text-gray-500'}`}>
            <span className="text-2xl">{m.icon}</span>
            <span className="text-xs mt-1">{m.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: symptom and mood picker components"
```

---

### Task 11: Log page — full daily record

**Files:**
- Modify: `src/pages/LogPage.jsx`

- [ ] **Step 1: Build `src/pages/LogPage.jsx`**

```jsx
import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import PageLayout from '../components/layout/PageLayout'
import SymptomPicker from '../components/log/SymptomPicker'
import MoodPicker from '../components/log/MoodPicker'
import { Button } from '../components/ui/button'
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

  useEffect(() => {
    async function loadExisting() {
      const { data } = await supabase.from('daily_logs').select('*')
        .eq('user_id', user.id).eq('log_date', dateStr).single()
      if (data) {
        setSymptoms(data.symptoms || [])
        setMood(data.mood || '')
        setNotes(data.notes || '')
      }
    }
    loadExisting()
  }, [dateStr, user.id])

  async function handleSave() {
    setSaving(true)
    const { error } = await supabase.from('daily_logs').upsert({
      user_id: user.id,
      log_date: dateStr,
      symptoms,
      mood,
      notes,
    }, { onConflict: 'user_id,log_date' })

    if (!error && isPeriodDay) {
      // Upsert cycle start
      await supabase.from('cycles').upsert({
        user_id: user.id,
        start_date: dateStr,
      }, { onConflict: 'user_id,start_date' })
    }

    setSaving(false)
    if (!error) setSaved(true)
  }

  return (
    <PageLayout title="Today's Log">
      <div className="space-y-5">
        {/* Date header */}
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <p className="text-brand-600 font-semibold text-lg">
            {format(new Date(dateStr + 'T00:00:00'), 'EEEE, MMMM d')}
          </p>
        </div>

        {/* Period toggle */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-600">🩸 Period day?</span>
            <button onClick={() => setIsPeriodDay(v => !v)}
              className={`w-12 h-6 rounded-full transition-colors ${isPeriodDay ? 'bg-brand-500' : 'bg-gray-200'}`}>
              <div className={`w-5 h-5 rounded-full bg-white shadow mx-0.5 transition-transform ${isPeriodDay ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        {/* Symptoms */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <SymptomPicker selected={symptoms} onChange={setSymptoms} />
        </div>

        {/* Mood */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <MoodPicker selected={mood} onChange={setMood} />
        </div>

        {/* Notes */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-sm font-semibold text-gray-600 mb-2">📝 Notes</p>
          <textarea
            value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="How are you feeling today?"
            className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-brand-300"
          />
        </div>

        {/* Save button */}
        <Button onClick={handleSave} disabled={saving || saved}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white rounded-xl h-12">
          {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Log'}
        </Button>
      </div>
    </PageLayout>
  )
}
```

- [ ] **Step 2: Verify log page works end to end**

```bash
npm run dev
```
Expected: Can select symptoms, mood, toggle period, write notes, save — data appears in Supabase table

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: log page with symptoms, mood, notes, and period toggle"
```

---

## Phase 4 — Statistics Page

### Task 12: Stats page with charts

**Files:**
- Create: `src/components/stats/CycleChart.jsx`, `src/components/stats/SymptomChart.jsx`
- Modify: `src/pages/StatsPage.jsx`

- [ ] **Step 1: Create `src/components/stats/CycleChart.jsx`**

```jsx
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { differenceInDays, parseISO, format } from 'date-fns'

export default function CycleChart({ cycles }) {
  if (!cycles || cycles.length < 2) {
    return <p className="text-gray-400 text-sm text-center py-4">Need at least 2 periods logged</p>
  }

  const sorted = [...cycles].sort((a, b) => a.start_date.localeCompare(b.start_date))
  const data = sorted.slice(1).map((cycle, i) => ({
    name: format(parseISO(cycle.start_date), 'MMM d'),
    days: differenceInDays(parseISO(cycle.start_date), parseISO(sorted[i].start_date)),
  }))

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis domain={[20, 40]} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Line type="monotone" dataKey="days" stroke="#ec4899" strokeWidth={2} dot={{ fill: '#ec4899' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/components/stats/SymptomChart.jsx`**

```jsx
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = ['#ec4899', '#f472b6', '#f9a8d4', '#fbcfe8', '#a855f7']

export default function SymptomChart({ logs }) {
  const counts = {}
  logs.forEach(log => {
    (log.symptoms || []).forEach(s => { counts[s] = (counts[s] || 0) + 1 })
  })

  const data = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }))

  if (data.length === 0) {
    return <p className="text-gray-400 text-sm text-center py-4">No symptom data yet</p>
  }

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" outerRadius={60} dataKey="value" label={({ name }) => name}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 3: Build `src/pages/StatsPage.jsx`**

```jsx
import { useState, useEffect } from 'react'
import { differenceInDays, parseISO } from 'date-fns'
import PageLayout from '../components/layout/PageLayout'
import CycleChart from '../components/stats/CycleChart'
import SymptomChart from '../components/stats/SymptomChart'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { predictNextPeriod } from '../utils/cycleCalculator'

export default function StatsPage() {
  const { user } = useAuth()
  const [cycles, setCycles] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: c }, { data: l }] = await Promise.all([
        supabase.from('cycles').select('*').eq('user_id', user.id).order('start_date'),
        supabase.from('daily_logs').select('*').eq('user_id', user.id),
      ])
      setCycles(c || [])
      setLogs(l || [])
      setLoading(false)
    }
    load()
  }, [user.id])

  if (loading) return <PageLayout title="Stats"><div className="text-center text-gray-400 mt-10">Loading...</div></PageLayout>

  if (cycles.length < 2) {
    return (
      <PageLayout title="Stats">
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm mt-4">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-gray-500">Log at least 2 periods to unlock insights</p>
        </div>
      </PageLayout>
    )
  }

  const sorted = [...cycles].sort((a, b) => a.start_date.localeCompare(b.start_date))
  const intervals = sorted.slice(1).map((c, i) => differenceInDays(parseISO(c.start_date), parseISO(sorted[i].start_date)))
  const avgCycle = Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length)
  const avgPeriod = cycles.filter(c => c.end_date).map(c => differenceInDays(parseISO(c.end_date), parseISO(c.start_date)) + 1)
  const avgPeriodLen = avgPeriod.length ? Math.round(avgPeriod.reduce((a, b) => a + b, 0) / avgPeriod.length) : '—'

  return (
    <PageLayout title="Stats">
      <div className="space-y-4">
        {/* Overview cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-brand-500">{avgCycle}</p>
            <p className="text-xs text-gray-400 mt-1">Avg cycle length (days)</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-brand-500">{avgPeriodLen}</p>
            <p className="text-xs text-gray-400 mt-1">Avg period length (days)</p>
          </div>
        </div>

        {/* Cycle length chart */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-600 mb-3">Cycle Length Trend</h3>
          <CycleChart cycles={cycles} />
        </div>

        {/* Symptom chart */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-600 mb-3">Top Symptoms</h3>
          <SymptomChart logs={logs} />
        </div>
      </div>
    </PageLayout>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: stats page with cycle and symptom charts"
```

---

## Phase 5 — Settings Page

### Task 13: Settings page

**Files:**
- Modify: `src/pages/SettingsPage.jsx`

- [ ] **Step 1: Build `src/pages/SettingsPage.jsx`**

```jsx
import { useState, useEffect } from 'react'
import PageLayout from '../components/layout/PageLayout'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const [profile, setProfile] = useState({ nickname: '', default_cycle_length: 28, default_period_length: 5, notify_days_before: 2, notify_ovulation: true, ai_provider: 'claude' })
  const [apiKey, setApiKey] = useState('')
  const [saving, setSaving] = useState(false)
  const [savingKey, setSavingKey] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.from('profiles').select('*').eq('id', user.id).single()
      .then(({ data }) => { if (data) setProfile(p => ({ ...p, ...data })) })
  }, [user.id])

  async function saveProfile() {
    setSaving(true)
    const { error } = await supabase.from('profiles').upsert({ id: user.id, ...profile })
    setMsg(error ? 'Error saving settings' : 'Settings saved!')
    setSaving(false)
    setTimeout(() => setMsg(''), 2000)
  }

  async function saveApiKey() {
    if (!apiKey.trim()) return
    setSavingKey(true)
    const { error } = await supabase.functions.invoke('save-api-key', {
      body: { apiKey: apiKey.trim(), provider: profile.ai_provider }
    })
    setSavingKey(false)
    setMsg(error ? 'Error saving API key' : 'API key saved securely!')
    setApiKey('')
    setTimeout(() => setMsg(''), 3000)
  }

  return (
    <PageLayout title="Settings">
      <div className="space-y-4">

        {/* Profile */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <h3 className="font-semibold text-brand-600">Profile</h3>
          <div className="space-y-1">
            <Label>Nickname</Label>
            <Input value={profile.nickname || ''} onChange={e => setProfile(p => ({ ...p, nickname: e.target.value }))} placeholder="Your name" />
          </div>
        </div>

        {/* Cycle defaults */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <h3 className="font-semibold text-brand-600">Cycle Defaults</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Cycle length (days)</Label>
              <Input type="number" min={20} max={45} value={profile.default_cycle_length}
                onChange={e => setProfile(p => ({ ...p, default_cycle_length: +e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>Period length (days)</Label>
              <Input type="number" min={1} max={10} value={profile.default_period_length}
                onChange={e => setProfile(p => ({ ...p, default_period_length: +e.target.value }))} />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <h3 className="font-semibold text-brand-600">Notifications</h3>
          <div className="space-y-1">
            <Label>Remind me X days before period</Label>
            <Input type="number" min={1} max={7} value={profile.notify_days_before}
              onChange={e => setProfile(p => ({ ...p, notify_days_before: +e.target.value }))} />
          </div>
          <div className="flex items-center justify-between">
            <Label>Ovulation reminder</Label>
            <button onClick={() => setProfile(p => ({ ...p, notify_ovulation: !p.notify_ovulation }))}
              className={`w-12 h-6 rounded-full transition-colors ${profile.notify_ovulation ? 'bg-brand-500' : 'bg-gray-200'}`}>
              <div className={`w-5 h-5 bg-white rounded-full shadow mx-0.5 transition-transform ${profile.notify_ovulation ? 'translate-x-6' : ''}`} />
            </button>
          </div>
        </div>

        {/* AI Assistant */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <h3 className="font-semibold text-brand-600">🤖 AI Health Assistant</h3>
          <div className="space-y-1">
            <Label>AI Provider</Label>
            <div className="flex gap-2">
              {['claude', 'gemini'].map(p => (
                <button key={p} onClick={() => setProfile(pr => ({ ...pr, ai_provider: p }))}
                  className={`flex-1 py-2 rounded-xl border-2 text-sm font-medium transition-colors ${profile.ai_provider === p ? 'border-brand-400 bg-brand-50 text-brand-600' : 'border-gray-200 text-gray-500'}`}>
                  {p === 'claude' ? '🤖 Claude' : '✨ Gemini'}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <Label>API Key</Label>
            <Input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)}
              placeholder={`Enter your ${profile.ai_provider} API key`} />
            <p className="text-xs text-gray-400">
              {profile.ai_provider === 'claude'
                ? 'Get yours at console.anthropic.com'
                : 'Get yours at aistudio.google.com'}
            </p>
          </div>
          <Button onClick={saveApiKey} disabled={savingKey || !apiKey.trim()}
            className="w-full bg-brand-500 hover:bg-brand-600 text-white">
            {savingKey ? 'Saving key...' : 'Save API Key Securely'}
          </Button>
        </div>

        {/* Save profile */}
        {msg && <p className="text-center text-brand-500 text-sm font-medium">{msg}</p>}
        <Button onClick={saveProfile} disabled={saving}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white">
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>

        {/* Sign out */}
        <Button variant="outline" onClick={signOut}
          className="w-full border-brand-200 text-brand-500 hover:bg-brand-50">
          Sign Out
        </Button>
      </div>
    </PageLayout>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add .
git commit -m "feat: settings page with profile, cycle defaults, notifications, and AI key config"
```

---

## Phase 6 — AI Health Assistant

### Task 14: Supabase Edge Functions

**Files:**
- Create: `supabase/functions/save-api-key/index.ts`, `supabase/functions/ai-chat/index.ts`

- [ ] **Step 1: Install Supabase CLI**

```bash
npm install -g supabase
supabase login
supabase link --project-ref YOUR_PROJECT_REF
```
> Find `YOUR_PROJECT_REF` in Supabase dashboard → Settings → General

- [ ] **Step 2: Set encryption secret**

```bash
supabase secrets set ENCRYPTION_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
```

- [ ] **Step 3: Create `supabase/functions/save-api-key/index.ts`**

```typescript
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const ENCRYPTION_KEY = Deno.env.get('ENCRYPTION_KEY')!

// ENCRYPTION_KEY must be a 64-char hex string (32 bytes).
// Set with: supabase secrets set ENCRYPTION_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < hex.length; i += 2) bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16)
  return bytes
}

async function encrypt(text: string): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw', hexToBytes(ENCRYPTION_KEY), 'AES-GCM', false, ['encrypt']
  )
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv }, keyMaterial, new TextEncoder().encode(text)
  )
  const combined = new Uint8Array(iv.length + encrypted.byteLength)
  combined.set(iv)
  combined.set(new Uint8Array(encrypted), iv.length)
  return btoa(String.fromCharCode(...combined))
}

serve(async (req) => {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return new Response('Unauthorized', { status: 401 })

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const { data: { user } } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
  if (!user) return new Response('Unauthorized', { status: 401 })

  const { apiKey, provider } = await req.json()
  const encrypted = await encrypt(apiKey)

  await supabase.from('profiles').update({
    ai_api_key_encrypted: encrypted,
    ai_provider: provider,
    has_ai_key: true,
  }).eq('id', user.id)

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' }
  })
})
```

- [ ] **Step 4: Create `supabase/functions/ai-chat/index.ts`**

```typescript
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const ENCRYPTION_KEY = Deno.env.get('ENCRYPTION_KEY')!

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < hex.length; i += 2) bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16)
  return bytes
}

async function decrypt(ciphertext: string): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw', hexToBytes(ENCRYPTION_KEY), 'AES-GCM', false, ['decrypt']
  )
  const combined = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0))
  const iv = combined.slice(0, 12)
  const data = combined.slice(12)
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, keyMaterial, data)
  return new TextDecoder().decode(decrypted)
}

const SYSTEM_PROMPT = `You are a compassionate women's health assistant specializing in menstrual health, reproductive wellness, and related topics. Answer questions about periods, PMS, PCOS, endometriosis, ovulation, and general cycle health. Be warm, supportive, and evidence-based. If a question is outside women's health, politely redirect. Always recommend consulting a doctor for medical diagnoses.`

serve(async (req) => {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return new Response('Unauthorized', { status: 401 })

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const { data: { user } } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
  if (!user) return new Response('Unauthorized', { status: 401 })

  const { data: profile } = await supabase.from('profiles')
    .select('ai_api_key_encrypted, ai_provider').eq('id', user.id).single()

  if (!profile?.ai_api_key_encrypted) {
    return new Response(JSON.stringify({ error: 'NO_API_KEY' }), { status: 400 })
  }

  const apiKey = await decrypt(profile.ai_api_key_encrypted)
  const { message, history } = await req.json()

  let reply = ''

  if (profile.ai_provider === 'gemini') {
    const contents = [
      ...history.map((m: { role: string; content: string }) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ]
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents, systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] } }) }
    )
    const data = await res.json()
    reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not respond.'
  } else {
    // Claude
    const messages = [
      ...history.map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
      { role: 'user', content: message }
    ]
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'claude-3-5-haiku-20241022', max_tokens: 1024, system: SYSTEM_PROMPT, messages })
    })
    const data = await res.json()
    reply = data.content?.[0]?.text || 'Sorry, I could not respond.'
  }

  return new Response(JSON.stringify({ reply }), {
    headers: { 'Content-Type': 'application/json' }
  })
})
```

- [ ] **Step 5: Deploy Edge Functions**

```bash
supabase functions deploy save-api-key
supabase functions deploy ai-chat
```

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: AI chat and save-api-key Supabase Edge Functions"
```

---

### Task 15: AI Chat page

**Files:**
- Create: `src/components/chat/ChatBubble.jsx`, `src/components/chat/ChatInput.jsx`, `src/components/chat/StarterPrompts.jsx`
- Modify: `src/pages/ChatPage.jsx`

- [ ] **Step 1: Create `src/components/chat/ChatBubble.jsx`**

```jsx
export default function ChatBubble({ role, content }) {
  const isUser = role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      {!isUser && <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-sm mr-2 shrink-0">🌸</div>}
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
        ${isUser
          ? 'bg-brand-500 text-white rounded-br-sm'
          : 'bg-white text-gray-700 shadow-sm rounded-bl-sm'}`}>
        {content}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/components/chat/ChatInput.jsx`**

```jsx
import { useState } from 'react'

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState('')

  function handleSend() {
    if (!text.trim() || disabled) return
    onSend(text.trim())
    setText('')
  }

  return (
    <div className="flex gap-2 p-4 bg-white border-t border-brand-100">
      <input value={text} onChange={e => setText(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
        placeholder="Ask about your cycle..."
        disabled={disabled}
        className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 disabled:bg-gray-50" />
      <button onClick={handleSend} disabled={disabled || !text.trim()}
        className="bg-brand-500 hover:bg-brand-600 text-white rounded-xl px-4 py-2 text-sm font-medium disabled:opacity-50">
        Send
      </button>
    </div>
  )
}
```

- [ ] **Step 3: Create `src/components/chat/StarterPrompts.jsx`**

```jsx
const PROMPTS = [
  "Why are my cramps so painful?",
  "What foods help during PMS?",
  "How do I know when I'm ovulating?",
  "What is a normal cycle length?",
  "Can stress affect my period?",
]

export default function StarterPrompts({ onSelect }) {
  return (
    <div className="p-4 space-y-2">
      <p className="text-xs text-gray-400 text-center mb-3">Suggested questions</p>
      {PROMPTS.map(p => (
        <button key={p} onClick={() => onSelect(p)}
          className="w-full text-left bg-white rounded-xl px-4 py-3 text-sm text-gray-600 shadow-sm hover:bg-brand-50 hover:text-brand-600 transition-colors border border-brand-100">
          {p}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Build `src/pages/ChatPage.jsx`**

```jsx
import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import PageLayout from '../components/layout/PageLayout'
import ChatBubble from '../components/chat/ChatBubble'
import ChatInput from '../components/chat/ChatInput'
import StarterPrompts from '../components/chat/StarterPrompts'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function ChatPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [hasKey, setHasKey] = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    // Check has_ai_key boolean — never selects the encrypted key column
    supabase.from('profiles').select('has_ai_key, ai_provider').eq('id', user.id).single()
      .then(({ data }) => setHasKey(!!data?.has_ai_key))
  }, [user.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(text) {
    const userMsg = { role: 'user', content: text }
    const history = messages.slice(-10)
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    const { data, error } = await supabase.functions.invoke('ai-chat', {
      body: { message: text, history }
    })

    setLoading(false)
    if (error || data?.error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I couldn't connect. Please check your API key in Settings." }])
    } else {
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
    }
  }

  if (hasKey === null) return <PageLayout title="AI Assistant"><div className="text-center text-gray-400 mt-10">Loading...</div></PageLayout>

  return (
    <div className="min-h-screen bg-brand-50 max-w-lg mx-auto flex flex-col">
      <header className="bg-white border-b border-brand-100 px-4 py-4 sticky top-0 z-40">
        <h1 className="text-xl font-bold text-brand-600">💬 AI Health Assistant</h1>
        <p className="text-xs text-gray-400 mt-0.5">Specialized in women's health</p>
      </header>

      <div className="flex-1 overflow-y-auto pb-36 pt-4">
        {!hasKey ? (
          <div className="mx-4 bg-white rounded-2xl p-6 text-center shadow-sm">
            <div className="text-4xl mb-3">🔑</div>
            <p className="text-gray-600 text-sm mb-4">Add your Claude or Gemini API key in Settings to start chatting.</p>
            <Link to="/settings" className="bg-brand-500 text-white rounded-xl px-6 py-2 text-sm font-medium">Go to Settings</Link>
          </div>
        ) : messages.length === 0 ? (
          <>
            <div className="mx-4 bg-white rounded-2xl p-4 shadow-sm mb-2 text-center">
              <div className="text-3xl mb-2">🌸</div>
              <p className="text-sm text-gray-500">Hi! I'm your personal health assistant. Ask me anything about your cycle.</p>
            </div>
            <StarterPrompts onSelect={sendMessage} />
          </>
        ) : (
          <div className="px-4">
            {messages.map((m, i) => <ChatBubble key={i} role={m.role} content={m.content} />)}
            {loading && (
              <div className="flex justify-start mb-3">
                <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-sm mr-2">🌸</div>
                <div className="bg-white rounded-2xl px-4 py-3 shadow-sm text-gray-400 text-sm">Thinking...</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {hasKey && (
        <div className="fixed bottom-16 left-0 right-0 max-w-lg mx-auto">
          <ChatInput onSend={sendMessage} disabled={loading} />
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: AI chat page with Claude/Gemini support"
```

---

## Phase 7 — Polish & Deploy

### Task 16: Day Log Modal for calendar

**Files:**
- Create: `src/components/calendar/DayLogModal.jsx`
- Modify: `src/pages/CalendarPage.jsx`

- [ ] **Step 1: Create `src/components/calendar/DayLogModal.jsx`**

```jsx
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'

export default function DayLogModal({ dateStr, onClose }) {
  const navigate = useNavigate()
  if (!dateStr) return null

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end" onClick={onClose}>
      <div className="bg-white w-full max-w-lg mx-auto rounded-t-2xl p-6" onClick={e => e.stopPropagation()}>
        <div className="w-10 h-1 bg-gray-200 rounded mx-auto mb-4" />
        <p className="text-center text-brand-600 font-semibold mb-4">
          {format(new Date(dateStr + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}
        </p>
        <button onClick={() => navigate(`/log?date=${dateStr}`)}
          className="w-full bg-brand-500 text-white rounded-xl py-3 font-medium hover:bg-brand-600">
          Open Log for This Day
        </button>
        <button onClick={onClose} className="w-full mt-2 text-gray-400 py-2 text-sm">Cancel</button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Update `CalendarPage.jsx` to use modal**

```jsx
import { useState, useEffect } from 'react'
import PageLayout from '../components/layout/PageLayout'
import MonthCalendar from '../components/calendar/MonthCalendar'
import DayLogModal from '../components/calendar/DayLogModal'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function CalendarPage() {
  const { user } = useAuth()
  const [cycles, setCycles] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(null)

  useEffect(() => {
    async function load() {
      const [{ data: cyclesData }, { data: logsData }] = await Promise.all([
        supabase.from('cycles').select('*').eq('user_id', user.id).order('start_date', { ascending: false }),
        supabase.from('daily_logs').select('log_date').eq('user_id', user.id),
      ])
      setCycles(cyclesData || [])
      setLogs(logsData || [])
      setLoading(false)
    }
    load()
  }, [user.id])

  if (loading) return <PageLayout title="🌸 Bloom"><div className="text-center text-gray-400 mt-10">Loading...</div></PageLayout>

  return (
    <PageLayout title="🌸 Bloom">
      {cycles.length === 0 && (
        <div className="bg-white rounded-2xl p-6 text-center mb-4 shadow-sm">
          <div className="text-3xl mb-2">👆</div>
          <p className="text-gray-500 text-sm">Tap any day to log your first period</p>
        </div>
      )}
      <MonthCalendar cycles={cycles} logs={logs} onDayClick={setSelectedDate} />
      <DayLogModal dateStr={selectedDate} onClose={() => setSelectedDate(null)} />
    </PageLayout>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: day log modal on calendar tap"
```

---

### Task 17: Browser notifications

**Files:**
- Create: `src/utils/notifications.js`
- Modify: `src/App.jsx`

- [ ] **Step 1: Create `src/utils/notifications.js`**

```js
import { predictNextPeriod, getOvulationDay } from './cycleCalculator'
import { differenceInDays, parseISO } from 'date-fns'

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function checkAndFireReminders(cycles, profile) {
  if (Notification.permission !== 'granted') return
  if (!cycles || cycles.length === 0) return

  const defaultCycleLength = profile?.default_cycle_length || 28
  const nextPeriod = predictNextPeriod(cycles, defaultCycleLength)
  if (!nextPeriod) return

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const daysUntil = differenceInDays(parseISO(nextPeriod), today)
  const notifyDays = profile?.notify_days_before ?? 2

  if (daysUntil === notifyDays) {
    new Notification('🌸 Bloom — Period Reminder', {
      body: `Your period is expected in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}. Be prepared! 💗`,
      icon: '/favicon.ico',
    })
  }

  // Ovulation reminder
  if (profile?.notify_ovulation) {
    const ovDay = getOvulationDay(nextPeriod)
    if (ovDay && differenceInDays(parseISO(ovDay), today) === 0) {
      new Notification('🌸 Bloom — Ovulation Day', {
        body: 'Today is your predicted ovulation day.',
        icon: '/favicon.ico',
      })
    }
  }
}
```

- [ ] **Step 2: Call `checkAndFireReminders` on app load in `CalendarPage.jsx`**

Add to `CalendarPage.jsx` after data loads (inside `load()` function after state is set):
```jsx
import { requestNotificationPermission, checkAndFireReminders } from '../utils/notifications'

// At end of load() after setCycles / setLogs:
const permission = await requestNotificationPermission()
if (permission) {
  const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  checkAndFireReminders(cyclesData || [], profileData)
}
```

This fires reminders once per app load (when the calendar page mounts), which is the right trigger point since the app has to be open for browser notifications to work.

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: browser notification permission and period reminders"
```

---

### Task 18: Deploy to Vercel

- [ ] **Step 1: Push code to GitHub**

```bash
git remote add origin https://github.com/YOUR_USERNAME/period-tracker.git
git branch -M main
git push -u origin main
```

- [ ] **Step 2: Deploy to Vercel**

1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
2. Select your repository
3. Framework preset: **Vite**
4. Add environment variables:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
5. Click Deploy

- [ ] **Step 3: Update Supabase Auth redirect URLs**

In Supabase dashboard → Authentication → URL Configuration:
- Site URL: `https://your-app.vercel.app`
- Redirect URLs: `https://your-app.vercel.app/**`

- [ ] **Step 4: Run full test suite**

```bash
npx vitest run
```
Expected: All tests pass

- [ ] **Step 5: Final commit**

```bash
git add .
git commit -m "feat: complete Period Tracker v1 — Bloom"
git push
```

---

## Summary

| Phase | Tasks | Deliverable |
|-------|-------|-------------|
| 1 | 1–6   | Auth, project setup, database |
| 2 | 7–9   | Calendar with period logging |
| 3 | 10–11 | Daily symptom & mood log |
| 4 | 12    | Stats & analytics charts |
| 5 | 13    | Settings + AI key configuration |
| 6 | 14–15 | AI Health Assistant chat |
| 7 | 16–18 | Modals, notifications, deployment |

**Estimated total:** ~60–80 implementation steps across 18 tasks.
