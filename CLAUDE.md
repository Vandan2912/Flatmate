# FlatSync — Claude Code guide

Cross-platform (iOS + Android) app for roommates: Splitwise-style expense
splitting + a move-in tracker, utilities, groceries, and a private personal tab.
**Expo (React Native) SDK 57 + Firebase.** Single codebase.

> ⚠️ **Expo has changed.** Read the exact versioned docs at
> https://docs.expo.dev/versions/v57.0.0/ before writing native/Expo code.
> See @AGENTS.md.

## Quick orientation

- **Stack:** Expo managed workflow · Firebase 12 (Auth + Firestore) · Zustand ·
  React Navigation v7 (bottom tabs + native stacks) · hand-rolled theme +
  UI primitives (no NativeWind/Paper) · `react-native-svg` for charts.
- **Entry:** `App.js` → `ThemeProvider` → `RootNavigator` (`src/navigation/`).
- **Data:** all reads go through live Firestore hooks in
  `src/utils/useHouseholdData.js`; all writes go through service modules in
  `src/services/`. **Screens never call Firestore directly.**
- **Money:** never use raw JS float math for splits — use the paise-safe helpers
  in `src/utils/format.js` and `src/services/splits.js`.

## Detailed docs (split by concern)

| Doc | What's in it |
|-----|--------------|
| [docs/architecture.md](docs/architecture.md) | Folder layout, navigation tree, data-flow, state management |
| [docs/data-model.md](docs/data-model.md) | Firestore collections, document shapes, relationships |
| [docs/features.md](docs/features.md) | Each module (expenses, checklist, utilities, …) and where its code lives |
| [docs/business-logic.md](docs/business-logic.md) | Balances/debt-simplification & split math — the tricky, must-not-break code |
| [docs/conventions.md](docs/conventions.md) | Coding conventions, theming, INR formatting, do's & don'ts |
| [docs/security.md](docs/security.md) | Firestore rules & the personal-data privacy guarantee |
| [docs/setup-and-run.md](docs/setup-and-run.md) | Env config, running, verifying, deploying rules |

## Golden rules (read before editing)

1. **Household size is flexible (2–6, default 3).** Never hardcode `3`. Derive
   member counts from `household.memberIds`.
2. **Personal data is private.** `personalLogs` must only ever be queried by
   `userId == current uid`. Never add a household-scoped query over them. The
   privacy is enforced in `firestore.rules` — keep the code consistent with it.
3. **Splits must sum exactly to the total.** Use `computeSplit` /
   `splitEqually`; they distribute rounding remainders. Don't reinvent them.
4. **Currency is INR only.** Always render money via `formatINR` (Indian digit
   grouping, e.g. ₹1,50,000).
5. **Verify by bundling.** After changes run
   `npx expo export --platform ios` — it catches import/resolution errors
   without needing a simulator. (There's no live device in most sessions.)
6. **Firebase v12 gotcha:** auth persistence lives in the RN build, resolved via
   `metro.config.js` (`unstable_enablePackageExports = true`). Don't remove it.

## Common tasks → where to look

- Add an expense field → `services/expenses.js` + `screens/app/AddExpenseScreen.js`
- Change how balances settle → `services/balances.js` (see docs/business-logic.md)
- Add a checklist/grocery/utility item type → the matching `services/*.js` +
  its screen, and seed data in `src/constants/index.js`
- New reminder → `services/notifications.js` + `store/notificationPrefs.js` +
  `utils/useReminders.js`
- New screen → add to the relevant stack in `src/navigation/*Stack.js`
