# ⚔️ Mortal Forge

> *Iron sharpens iron.*

A full-stack AI-powered fitness mobile app built with React Native, Expo, and Supabase. Mortal Forge connects workout logging, nutrition tracking, and recovery monitoring into one intelligent system that adapts to how your body actually feels.

---

## ✨ Features

### 🏋️ Workout Logger
- Log exercises, sets, reps, and RPE (Rate of Perceived Exertion)
- Auto-progression algorithm that suggests next set weight based on performance
- One-tap set completion with visual feedback

### 🍖 Nutrition Tracker
- Log meals across 6 meal types (breakfast, lunch, dinner, snack, pre/post workout)
- Real-time macro breakdown (calories, protein, carbs, fat)
- Common food database with quantity adjustment

### 😴 Readiness Check-in
- Morning check-in for sleep, energy, and soreness
- Readiness score (0–100%) that automatically adjusts workout intensity
- Sore area body map to track recovery

### 🤖 AI Coach
- Powered by Anthropic Claude API
- Aware of your recent training history and readiness scores
- Stoic, no-fluff coaching style

### ⚙️ Profile & TDEE Calculator
- Mifflin-St Jeor BMR formula
- Goal-based macro targets (fat loss, muscle gain, recomp, strength, endurance)
- Activity level adjustment

### 📊 Dashboard
- Real-time stats: total workouts, current streak, total volume lifted
- Quick access to all app features

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native + Expo SDK 56 |
| Language | TypeScript |
| Backend | Supabase (PostgreSQL + Auth + Edge Functions) |
| AI | Anthropic Claude API (via Supabase Edge Function) |
| State | React useState / useEffect |
| Auth Storage | expo-secure-store |

---

## 🗄️ Database Schema

- `profiles` — user biometrics, goals, macro targets
- `exercises` — exercise library
- `workout_templates` — saved workout plans
- `workout_sessions` — logged workout sessions with readiness data
- `session_sets` — individual set logs (weight, reps, RPE)
- `food_items` — food database
- `meal_logs` — daily nutrition logs

All tables secured with Row Level Security (RLS).

---

## 🧠 Progression Algorithm

The auto-progression engine adjusts weight recommendations based on RPE:

- RPE > 9 → reduce weight 2.5–7.5%
- RPE < 7 → increase weight 2.5–5%
- Hit top of rep range with good RPE → increase weight next session
- All weights rounded to nearest 1.25kg increment

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Expo CLI
- EAS CLI
- Supabase account

### Installation

```bash
git clone https://github.com/yourusername/mortal-forge
cd mortal-forge
npm install
```

### Environment Setup

Create `lib/supabase.ts` with your Supabase credentials:

```typescript
const supabaseUrl = 'YOUR_SUPABASE_URL'
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY'
```

### Database Setup

Run the SQL schema in your Supabase SQL Editor (see `/docs/schema.sql`).

### Run the app

```bash
npx expo start
```

### Build for Android

```bash
eas build --profile preview --platform android
```

---

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Your Supabase anon public key |
| `ANTHROPIC_API_KEY` | Your Anthropic API key (set as Supabase secret) |

---

## 📦 Project Structure

```
mortal-forge/
├── App.tsx              # Entry point + auth flow
├── Dashboard.tsx        # Main dashboard screen
├── Workout.tsx          # Workout logger screen
├── Nutrition.tsx        # Nutrition tracker screen
├── Readiness.tsx        # Morning check-in screen
├── AICoach.tsx          # AI coach chat screen
├── Profile.tsx          # Profile + TDEE calculator
├── lib/
│   ├── supabase.ts      # Supabase client
│   └── progression.ts   # Auto-progression algorithm
└── supabase/
    └── functions/
        └── ai-coach/    # Edge function for AI coach
            └── index.ts
```

---

## 🗺️ Roadmap

- [ ] Google Play Store release
- [ ] Apple App Store release
- [ ] Barcode scanner for nutrition
- [ ] Progress charts and analytics
- [ ] RevenueCat paywall integration
- [ ] HealthKit / Google Fit HRV sync
- [ ] Workout templates

---

## 👨‍💻 Author

**Amine Badri**
- LinkedIn: [your LinkedIn URL]
- GitHub: [your GitHub URL]

---

## 📄 License

MIT License — feel free to use this project as inspiration for your own.

---

*Built solo from scratch. Every screen, every algorithm, every database query.*
