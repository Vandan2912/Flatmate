# FlatSync

A cross-platform (iOS + Android) app for roommates: Splitwise-style expense
splitting plus a move-in tracker, utilities, groceries, and a private personal
tab. Built with **Expo (React Native)** + **Firebase**.

## Features
- **Auth & Household** — email/password login; create a household or join with a
  6-character invite code (2–6 members, default 3).
- **Home dashboard** — your flat balance, upcoming rent/electricity, checklist
  progress, quick-add FAB, shortcuts.
- **Expenses** — add expenses with 4 split types (equal / unequal / % / shares),
  recurring monthly drafts, an activity feed, monthly summary, and a **debt-
  simplification** balances screen (minimum settle-up transactions) + settle up.
- **Move-in checklist** — shared + private-per-member items, statuses, assignees,
  cost tracking, and "actual cost → auto-create split expense".
- **Utilities** — electricity units vs the 200-free-unit Gruha Jyothi threshold
  (progress + near-limit alert), bill logging with auto-split, month-over-month
  history.
- **Groceries** — shared list, categories, check-off, restock toggles.
- **Personal (private)** — weight log with an SVG line chart + high-protein veg
  tips. Only the owner can read this data (enforced by security rules).
- **Reminders** — local scheduled notifications for rent, bills, settlements,
  restock.
- Dark mode, offline support, INR formatting (₹1,50,000), empty/loading/error
  states.

## Setup

1. **Install deps**
   ```bash
   npm install
   ```

2. **Create a Firebase project** at https://console.firebase.google.com
   - Add a **Web app** and copy its config.
   - Enable **Authentication → Email/Password**.
   - Create a **Firestore** database (production mode).

3. **Configure env**
   ```bash
   cp .env.example .env
   # paste your Firebase web config values into .env
   ```

4. **Deploy the security rules** (important — enforces personal-data privacy):
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use <your-project-id>
   firebase deploy --only firestore:rules
   ```

5. **Run**
   ```bash
   npx expo start
   ```
   Open in a dev build or Expo Go. Note: **local notifications require a dev
   build** (not Expo Go) on SDK 53+.

## Data model (Firestore)
`households`, `users`, `expenses`, `settlements`, `checklistItems`,
`utilityReadings`, `groceryItems`, `personalLogs` (private).

## Project structure
```
src/
  config/firebase.js        Firebase init (auth persistence + offline cache)
  theme/                    Theme system + dark mode
  store/                    Zustand stores (session, notif prefs)
  services/                 Firestore CRUD + business logic (balances, splits…)
  utils/                    Hooks (live collections, balances) + formatting
  components/               Reusable UI, LineChart, ErrorBoundary, OfflineBanner
  navigation/               Root + tab + per-tab stacks
  screens/                  Auth, household setup, and all app screens
firestore.rules             Security rules (personalLogs are owner-only)
```
