# 🔥 CalorIQ — Intelligent Calorie & Nutrition Tracker

A full-featured, production-grade calorie tracking web application built with HTML, CSS, and vanilla JavaScript using localStorage for data persistence.

## 🚀 Getting Started

Just open `index.html` in any modern browser — no server or build step needed.

### Demo Accounts

| Role  | Username | Password  |
|-------|----------|-----------|
| 👑 Admin | `admin` | `admin123` |
| 👤 User  | `john`  | `user123`  |
| 👤 User  | `sarah` | `user123`  |

---

## ✨ Features

### User Dashboard (`dashboard.html`)
- **Overview** — Real-time stats: calorie intake, calories burnt, BMI, burn ratio
- **Log Meals** — Track breakfast, lunch, dinner & snacks with time, food item, and calories
  - Food search with auto-suggestions (33+ foods)
  - Quick-add buttons for popular foods
  - Delete individual meal entries
- **Exercise Tracker** — Log workouts with activity type, duration, calories burnt, and time
  - Quick-add for 14 common exercises
  - Today's exercise summary with stats
- **Reports** — Daily / Weekly / Monthly reports with:
  - Total intake, burnt, net calories, avg per day
  - Visual bar charts, meal breakdown, day-by-day table
  - Best performing day
- **BMI Index** — BMI calculator with:
  - Ideal weight range
  - BMR (Basal Metabolic Rate) and activity level TDEE estimates
  - Visual BMI scale
- **Alerts & Notifications** — Smart alert system that detects:
  - No exercise logged by 6 PM → alert
  - Low burn ratio (< 30% of intake) → alert
  - Calorie goal exceeded → alert
  - Missed breakfast/lunch → reminder
  - Great performance (≥ 50% burn) → celebration
  - Toggle notification settings on/off
- **Profile** — Edit personal info, height, weight, age, calorie goal

### Admin Panel (`admin.html`)
- **Dashboard** — Platform-wide stats, all users' today status, weekly chart, burn ratio distribution
- **User Management** — Full CRUD: view all users, add new user, toggle roles (user ↔ admin), delete users
- **Platform Reports** — Weekly/monthly reports per user with BMI, intake, burn ratio, performance rating
- **Leaderboard** — Rank users by burn ratio with medal system 🥇🥈🥉
- **System Alerts** — View all alerts across all users with statistics

---

## 📁 File Structure

```
calorie-tracker/
├── index.html          # Login / Register page
├── dashboard.html      # User dashboard (main app)
├── admin.html          # Admin control panel
├── css/
│   └── style.css       # Complete stylesheet (~600 lines)
└── js/
    ├── data.js         # LocalStorage DB layer + seed data + utilities
    ├── auth.js         # Login / Register / Session management
    ├── notifications.js # Smart alert engine
    ├── reports.js      # Report generation logic
    └── toast.js        # Toast notification UI
```

---

## 🔔 Alert System

Alerts are triggered automatically and shown as:
1. **Toast popups** — Slide-in notifications top-right corner
2. **Alerts page** — Full history with severity indicators
3. **Alert badge** — Red badge on sidebar nav item

Alert types:
- `no_exercise` — No exercise logged after 6 PM
- `low_burn` — Burn ratio below 30%
- `over_goal` — Daily calorie goal exceeded
- `no_breakfast` — Breakfast not logged after 10 AM
- `no_lunch` — Lunch not logged after 3 PM
- `great_burn` — Achievement when burn ≥ 50% intake

---

## 📊 Calculations

- **BMI** = weight(kg) / height(m)²
- **BMR** (Mifflin-St Jeor) = 10W + 6.25H - 5A + 5 (M) / -161 (F)
- **Burn Ratio** = (Calories Burnt / Calories Intake) × 100
- **Net Calories** = Total Intake − Total Burnt

---

## 🎨 Design

- Dark health dashboard aesthetic
- Color palette: Deep navy (#0a0f1e) + Emerald green (#00e676) + Orange (#ff6d00)
- Fonts: Syne (display) + DM Sans (body)
- Fully responsive for mobile, tablet, desktop
