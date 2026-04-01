# Period Tracker App — Design Specification

**Date:** 2026-04-01  
**Project:** Web-based Period Tracker App (Flo-inspired)  
**Tech Stack:** React + Vite + Tailwind CSS + shadcn/ui + Supabase  
**Target Language:** English (primary audience: Western/English-speaking users)

---

## 1. Project Overview

A web-based period tracking app for young women with a soft pink aesthetic, covering period logging, symptom tracking, data analytics, and AI-powered Q&A. Users register with email, data is stored in the cloud (Supabase), accessible across devices.

### Design Principles
- **Simple & Intuitive** — Easy to use with no technical knowledge required
- **Beautiful First** — Soft pink theme that makes period tracking feel like self-care
- **Mobile First** — Optimized for phone screens, compatible with desktop
- **English UI** — All interface text in English; targeting Western/English-speaking users

---

## 2. Feature Scope

### Core Features
1. **Period Logging & Prediction** — Log start/end dates of each period; auto-predict next period and ovulation based on history
2. **Symptom & Mood Tracking** — Daily log of physical symptoms (cramps, headache, fatigue, bloating, etc.) and mood (happy, calm, irritable, sad, tired)
3. **Visual Calendar View** — Monthly calendar with color-coded period days, ovulation window, fertile window, and safe days
4. **Cycle Statistics & Analytics** — Average cycle length, period duration trends, symptom frequency charts
5. **Browser Reminder Notifications** — Alert X days before predicted period; ovulation day reminder
6. **Daily Notes** — Free-text diary entry per day
7. **AI Health Assistant** — Chat interface powered by Claude or Gemini; focused on period & women's health Q&A; users provide their own API key

### Out of Scope (not in this version)
- Native mobile app (iOS/Android)
- Social / community features
- Contraception pill tracker
- Pregnancy mode

---

## 3. Technical Architecture

### Tech Stack
| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend Framework | React 18 + Vite | Component-based development, fast builds |
| Styling | Tailwind CSS | Custom pink theme, responsive layout |
| UI Components | shadcn/ui | Pre-built calendar, modals, forms |
| Backend / DB | Supabase | Database, auth, real-time sync |
| Routing | React Router v6 | Page navigation |
| Charts | Recharts | Data visualization on Stats page |
| State Management | React Context + useState | Lightweight, no Redux needed |
| AI Proxy | Supabase Edge Functions | Securely call Claude/Gemini API server-side |

### System Architecture

```
Browser (React App)
    ├── React Router (page routing)
    ├── Tailwind CSS + shadcn/ui (UI layer)
    ├── React Context (global state: user info, current cycle data)
    └── Supabase JS SDK
            ├── supabase.auth (login / register / logout)
            ├── supabase.from(table) (data CRUD)
            └── supabase.functions.invoke('ai-chat') (AI proxy)
                        │
                        ▼
               Supabase Cloud
                    ├── PostgreSQL Database
                    ├── Row Level Security (data isolation per user)
                    ├── Auth (JWT Token management)
                    └── Edge Functions
                            └── ai-chat: receives message + user API key,
                                calls Claude or Gemini, returns response
```

---

## 4. Page Structure

### 4.1 Route Map
```
/                   → redirect to /calendar (logged in) or /login (guest)
/login              → Login page
/register           → Register page
/calendar           → Home: Calendar view (default landing)
/log                → Today's Log page
/stats              → Statistics & Analytics page
/chat               → AI Health Assistant page
/settings           → Settings page
```

### 4.2 Page Details

#### Login / Register (/login, /register)
- Pink branded logo + app name
- Email + password form
- Supabase Auth handles all auth logic (email verification enabled; prompt user to check inbox after sign-up)
- On success → redirect to /calendar
- "Forgot password?" link → triggers Supabase reset-password email
- Session management: Supabase JS SDK auto-refreshes token; `onAuthStateChange` restores session on page load
- Unverified users see a banner with a "Resend verification email" button

#### Home: Calendar View (/calendar)
- Monthly grid; each cell = one day
- Color coding (see Section 7.2 for full rules):
  - 🌸 Deep pink: actual period days
  - 🟥 Light red: fertile / high-risk window
  - 🟣 Purple: ovulation day
  - ⚪ Default: safe days
  - Pink outline: today
  - Small dot: day has a daily log entry
- Top banner: "Next period in X days" countdown
- Tap a date → open day detail modal (quick log shortcut)
- Left/right arrows to navigate months

#### Today's Log (/log)
- Defaults to today; date picker to switch days
- **Period marker**: toggle — Is today a period day? (start / ongoing / end)
- **Symptom picker** (icon grid, multi-select): Cramps, Headache, Fatigue, Bloating, Back pain, Nausea, Breast tenderness, Mood swings
- **Mood picker** (single-select icons): 😊 Happy / 😐 Calm / 😤 Irritable / 😢 Sad / 😩 Exhausted
- **Notes text area**: free-form diary entry
- Save button; shows success toast on save

#### Statistics (/stats)
- Cycle overview card: current cycle day, last period start date
- Line chart: cycle lengths over last 6 cycles
- Bar chart: period duration over last 3 months
- Pie chart: Top 5 most frequent symptoms
- Average stats: avg cycle length, avg period duration
- Empty state: "Log at least 2 periods to unlock insights"

#### AI Health Assistant (/chat)
- Clean chat bubble interface (user messages right, AI messages left)
- Model selector at top: Claude / Gemini (reflects which key the user has saved)
- System prompt locked to period & women's health topics; off-topic questions politely declined
- If no API key is configured → prompt card: "Add your API key in Settings to enable AI chat"
- Chat history stored locally in browser (sessionStorage); not persisted to Supabase (privacy)
- Suggested starter questions shown when chat is empty (e.g. "Why are my cramps so painful?", "What foods help during PMS?")

#### Settings (/settings)
- **Profile**: nickname, avatar (optional)
- **Cycle defaults**: default cycle length (28 days), default period duration (5 days)
- **Notifications**: days-before reminder (1–7), ovulation reminder toggle
- **AI Assistant**: 
  - Provider selector: Claude / Gemini
  - API key input field (masked, stored encrypted in `profiles` table)
  - Test connection button
  - Link to get API key (Anthropic / Google AI Studio)
- **Account**: change password, sign out, delete account

---

## 5. Database Design (Supabase)

### 5.1 Table Schemas

#### `profiles` table (extended user info)
```sql
id                    uuid  PRIMARY KEY  -- matches auth.users.id
nickname              text
avatar_url            text
default_cycle_length  int   DEFAULT 28
default_period_length int   DEFAULT 5
notify_days_before    int   DEFAULT 2
notify_ovulation      bool  DEFAULT true
ai_provider           text  DEFAULT 'claude'  -- 'claude' | 'gemini'
ai_api_key_encrypted  text  -- encrypted API key; never exposed to client directly
created_at            timestamptz DEFAULT now()
```

#### `cycles` table (each period record)
```sql
id          uuid  PRIMARY KEY DEFAULT gen_random_uuid()
user_id     uuid  REFERENCES auth.users(id) ON DELETE CASCADE
start_date  date  NOT NULL
end_date    date  -- nullable; filled when period ends
created_at  timestamptz DEFAULT now()
```

#### `daily_logs` table (daily health record)
```sql
id          uuid  PRIMARY KEY DEFAULT gen_random_uuid()
user_id     uuid  REFERENCES auth.users(id) ON DELETE CASCADE
log_date    date  NOT NULL
symptoms    text[]  -- e.g. ['cramps', 'headache']
mood        text    -- e.g. 'happy', 'calm', 'irritable'
notes       text
created_at  timestamptz DEFAULT now()
UNIQUE(user_id, log_date)
```

### 5.2 Row Level Security (RLS) Policies
All tables have RLS enabled. Each user can only read and write their own data:
```sql
-- cycles table (same pattern applies to daily_logs, substituting user_id)
CREATE POLICY "select own rows"  ON cycles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert own rows"  ON cycles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update own rows"  ON cycles FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete own rows"  ON cycles FOR DELETE USING (auth.uid() = user_id);

-- profiles table uses id instead of user_id
CREATE POLICY "select own profile"  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "insert own profile"  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "update own profile"  ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
-- ai_api_key_encrypted column is excluded from SELECT policies via a DB view if needed
```

---

## 6. Component Structure

```
src/
├── main.jsx                    # Entry point
├── App.jsx                     # Route configuration
├── lib/
│   └── supabase.js             # Supabase client init
├── context/
│   └── AuthContext.jsx         # Global auth state
├── pages/
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── CalendarPage.jsx        # Home: calendar view
│   ├── LogPage.jsx             # Today's log
│   ├── StatsPage.jsx           # Statistics & analytics
│   ├── ChatPage.jsx            # AI Health Assistant
│   └── SettingsPage.jsx        # Settings
├── components/
│   ├── layout/
│   │   ├── BottomNav.jsx       # Bottom navigation bar (5 tabs: Calendar, Log, Chat, Stats, Settings)
│   │   └── PageLayout.jsx      # Shared page wrapper
│   ├── calendar/
│   │   ├── MonthCalendar.jsx   # Monthly calendar grid
│   │   ├── DayCell.jsx         # Single day cell
│   │   └── DayLogModal.jsx     # Day detail popup
│   ├── log/
│   │   ├── SymptomPicker.jsx   # Symptom icon multi-select
│   │   └── MoodPicker.jsx      # Mood single-select
│   ├── chat/
│   │   ├── ChatBubble.jsx      # Message bubble (user / AI)
│   │   ├── ChatInput.jsx       # Text input + send button
│   │   └── StarterPrompts.jsx  # Suggested questions for empty state
│   └── stats/
│       ├── CycleChart.jsx      # Cycle length line chart
│       └── SymptomChart.jsx    # Symptom frequency pie chart
└── utils/
    └── cycleCalculator.js      # Period prediction logic (pure functions)
```

The Edge Function lives at the **project root** (not inside `src/`), following Supabase CLI conventions:
```
supabase/
└── functions/
    └── ai-chat/
        └── index.ts            # Edge Function: JWT-authenticated, reads encrypted key server-side, proxies to Claude/Gemini
```

---

## 7. Prediction Algorithm & Calendar Color Coding

### 7.1 Prediction Algorithm
Calculated from the most recent 3–6 period records:
- **Average cycle length** = mean interval (days) between consecutive period start dates
- **Next period prediction** = last period start date + average cycle length
- **Ovulation day** = next period prediction − 14 days
- **Fertile / high-risk window** = ovulation day − 5 days to ovulation day + 1 day (7 days total)
- **Safe days** = days between period end and start of fertile window; days after fertile window ends
- Fallback: if fewer than 2 records, use the user's default cycle length (28 days)

### 7.2 Calendar Color Coding (priority high → low, mutually exclusive except dot & outline)
| State | Color | Description |
|-------|-------|-------------|
| Period day | Deep pink `#ec4899` | Actual logged period days |
| Ovulation day | Purple `#a855f7` | Predicted ovulation day |
| Fertile / high-risk | Light red `#fca5a5` | Fertile window (ovulation ±5/+1 days) |
| Safe day | Default white/grey | No special highlight |
| Today | Pink circle outline | Overlaid on any state |
| Has log entry | Small pink dot | Bottom of cell if daily_log exists |

> Ovulation day is always rendered in purple on top of the light-red fertile background.

---

## 8. AI Health Assistant — Technical Details

### 8.1 Supabase Edge Function: `ai-chat`
- Deployed at: `supabase/functions/ai-chat/index.ts`
- Invoked client-side via `supabase.functions.invoke('ai-chat', { body: { message, history } })`
- The function reads the user's `ai_api_key_encrypted` and `ai_provider` from the `profiles` table (server-side only — never sent to the browser)
- Calls the appropriate API:
  - **Claude**: `POST https://api.anthropic.com/v1/messages` (model: `claude-3-5-haiku`)
  - **Gemini**: `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`
- System prompt (prepended to every conversation):
  ```
  You are a compassionate women's health assistant specializing in menstrual health,
  reproductive wellness, and related topics. Answer questions about periods, PMS,
  PCOS, endometriosis, ovulation, and general cycle health. Be warm, supportive,
  and evidence-based. If a question is outside women's health, politely redirect.
  Always recommend consulting a doctor for medical diagnoses.
  ```
- Returns `{ reply: string }` to the frontend

### 8.2 API Key Storage & Encryption
- User enters API key in Settings → sent over HTTPS to a dedicated `save-api-key` Edge Function
- The Edge Function encrypts the key using AES-256-GCM with a secret `ENCRYPTION_KEY` stored as a Supabase Edge Function secret (set via `supabase secrets set ENCRYPTION_KEY=...`)
- Encrypted ciphertext is stored in `profiles.ai_api_key_encrypted`
- The raw key is **never** stored in the browser, never returned to the client, and never logged
- Key is decrypted only inside the `ai-chat` Edge Function at call time, using the same `ENCRYPTION_KEY` secret
- The `ai_api_key_encrypted` column should be excluded from any client-facing SELECT by adding a Postgres view or column-level security

---

## 9. Color Theme (Tailwind Custom Config)

```js
// tailwind.config.js
colors: {
  pink: {
    50:  '#fdf2f8',
    100: '#fce7f3',
    200: '#fbcfe8',
    300: '#f9a8d4',
    400: '#f472b6',
    500: '#ec4899',  // primary brand color
    600: '#db2777',
    700: '#be185d',
  }
}
```

---

## 10. Non-Functional Requirements

- **Responsive**: Mobile-first (375px+), fully functional on desktop
- **Security**: Supabase RLS isolates all user data; AI API keys never exposed to client
- **Performance**: Vite production build, first contentful paint < 3s
- **Notifications**: Browser-native `Notification API`; permission requested on first login; checks run client-side when app is open (no backend push in v1; upgradeable to Web Push via Edge Functions)
- **Empty states**: New users see a friendly onboarding card on calendar ("Tap today to log your first period"); Stats page shows "Log at least 2 periods to see insights"
- **Error handling**: All Supabase calls wrapped in try/catch; network errors show toast; loading states use Skeleton components
- **Deployment**: Vercel (free tier) connected to GitHub repo
  - Required env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (from Supabase project Settings → API)
  - Set these in Vercel project → Settings → Environment Variables

---

## 11. Development Phases

| Phase | Scope | Goal |
|-------|-------|------|
| Phase 1 | Project setup + Supabase connection + Login/Register | Users can sign up and log in |
| Phase 2 | Calendar page + Period logging | Users can log and see their periods |
| Phase 3 | Today's Log page (symptoms / mood / notes) | Users can track daily health |
| Phase 4 | Stats page + prediction algorithm | Users can see analytics and forecasts |
| Phase 5 | Settings page (cycle defaults + notifications) + AI section (API key input + provider selector) | Full settings; AI key can be saved |
| Phase 6 | AI Health Assistant chat UI + Edge Functions (`ai-chat`, `save-api-key`) | Users can chat with AI |
| Phase 7 | UI polish + mobile testing + deploy to Vercel | Complete, deployable v1 |

> Note: Phase 5 deliberately precedes Phase 6 so the API key infrastructure is in place before the chat UI is built.
