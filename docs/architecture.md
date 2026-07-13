# Architecture

## Layered design

```
Screens (src/screens)          UI only. No Firestore calls.
    │  read via hooks           write via services
    ▼
Hooks (src/utils)              useHouseholdData.js, useCollection.js, useReminders.js
    │                          — live Firestore subscriptions, derived state
    ▼
Services (src/services)        All Firestore CRUD + business logic
    │
    ▼
Firebase (src/config)          Auth + Firestore init (persistence + offline cache)
```

**Rule:** screens depend on hooks (for reads) and services (for writes). They
must not import `firebase/firestore` directly. This keeps queries and security
assumptions in one place.

## Folder layout

```
App.js                     ErrorBoundary → SafeArea → ThemeProvider → OfflineBanner + RootNavigator
app.config.js              Dynamic Expo config; injects Firebase env into `extra`
metro.config.js            Enables package-exports (Firebase v12 RN build)
firestore.rules            Security rules  (see docs/security.md)
firebase.json              Firebase CLI config
src/
  config/firebase.js       initializeApp + auth (AsyncStorage) + Firestore (persistent cache)
  constants/index.js       Categories, seed data, thresholds, invite-code gen
  theme/
    theme.js               Palettes (light/dark), spacing, radius, type scale
    ThemeContext.js        ThemeProvider + useTheme(); persists light/dark/system
  store/
    session.js             Zustand: firebase user + profile + household + members
    notificationPrefs.js   Zustand: notification toggles (AsyncStorage-persisted)
  services/                CRUD + logic (see docs/features.md & business-logic.md)
  utils/
    format.js              INR formatting, paise-safe split helpers, dates
    useCollection.js       Generic live household-scoped Firestore query hook
    useHouseholdData.js    useExpenses/useBalances/useChecklistProgress/…
    useReminders.js        Re-schedules local notifications from data
  components/
    ui.js                  Screen, Card, AppText, Button, Input, Avatar, Chip, …
    LineChart.js           SVG line chart (weight log)
    ErrorBoundary.js       Catches render crashes
    OfflineBanner.js       NetInfo-based offline indicator
  navigation/
    RootNavigator.js       Routes by session state (see below)
    TabNavigator.js        5 bottom tabs; mounts useReminders()
    HomeStack, ExpensesStack, ChecklistStack, PersonalStack
  screens/
    auth/AuthScreen.js
    household/HouseholdSetupScreen.js
    SetupNeededScreen.js   Shown if Firebase env is missing
    app/*                  All in-app screens
```

## Navigation tree

```
RootNavigator (native stack, chooses ONE based on session):
  ├─ SetupNeeded          firebase env missing
  ├─ Loading              while auth initializes
  ├─ Auth                 not signed in
  ├─ HouseholdSetup       signed in, no household
  └─ Main → TabNavigator  fully set up
        ├─ Home      → HomeStack:      Dashboard, Settings
        ├─ Expenses  → ExpensesStack:  ExpensesList, AddExpense(modal),
        │                              ExpenseDetail, Balances, MonthlySummary,
        │                              Utilities, LogUtility(modal), Recurring
        ├─ Checklist → ChecklistStack: ChecklistList, AddChecklistItem(modal),
        │                              ChecklistItemDetail
        ├─ Grocery   → GroceryScreen (single screen)
        └─ Personal  → PersonalStack:  PersonalHome, AddWeight(modal)
```

**Cross-tab navigation:** React Navigation resolves route names across the whole
tree, so e.g. `navigation.navigate('Utilities')` from Home lands in the Expenses
stack, and the checklist auto-split does
`navigate('Expenses', { screen: 'AddExpense', params: { prefill } })`.

## Session bootstrap (`store/session.js`)

`init()` (called once from `RootNavigator`) attaches
`onAuthStateChanged`. On sign-in it live-subscribes to the user's `users/{uid}`
doc, and from that to their `households/{id}` doc + member profiles. Any change
(joining a household, a member's name) propagates automatically, which is what
drives the RootNavigator to switch screens.

## State management

- **Server state** → Firestore live listeners (via hooks). No caching layer
  needed; Firestore's offline cache handles persistence + resync.
- **Session** → `useSession` (Zustand).
- **Notification prefs** → `useNotifPrefs` (Zustand + AsyncStorage).
- **Theme** → React Context (`ThemeProvider`).
- **Local screen state** → `useState` within screens.
