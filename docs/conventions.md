# Conventions

## Money & numbers
- **Currency is INR only.** Render every amount with `formatINR(n)` from
  `utils/format.js` — Indian digit grouping (₹1,50,000). Pass
  `{ decimals: true }` where paise matter (split shares).
- Splitting math: use `computeSplit` / `splitEqually` (paise-safe). Never
  `amount / n`.

## Household sizing
- Support **2–6 members, default 3** (`HOUSEHOLD_MIN/MAX/DEFAULT` in constants).
- **Never hardcode 3.** Read `household.memberIds` for counts / iteration.

## Data access
- Screens read through hooks (`utils/useHouseholdData.js`,
  `utils/useCollection.js`) and write through `services/*`.
- Don't import `firebase/firestore` inside a screen.
- New household-scoped collection? Add a `where('householdId','==',id)` query
  (via `useHouseholdCollection`) and matching security rules.

## Privacy
- `personalLogs` are owner-only. Every query must filter
  `where('userId','==',uid)`. Never expose them household-wide. Keep code aligned
  with `firestore.rules`.

## Theming & UI
- Use `useTheme()` for all colors/spacing/radius/fontSize — no hardcoded hex in
  screens (except inside `theme/theme.js`). Both light & dark must look right.
- Build UI from `components/ui.js` primitives: `Screen`, `Card`, `AppText`
  (variants: display/title/heading/subheading/body/small/tiny), `Button`
  (primary/soft/ghost/danger), `Input`, `Avatar`, `Chip`, `ProgressBar`,
  `Divider`, `EmptyState`, `Loading`.
- One accent color (indigo). Keep it minimal, generous spacing.
- Always provide **empty / loading** states (use `EmptyState` / `Loading`).

## Screens & navigation
- One screen per file in `screens/app/`, `PascalCaseScreen.js`.
- Register screens in the relevant `navigation/*Stack.js`. Modals use
  `options={{ presentation: 'modal' }}`.
- Cross-tab nav: `navigate('<Tab>', { screen: '<Route>', params })`.

## Services
- One service module per domain (`expenses`, `checklist`, …). Functions are
  thin async Firestore ops; keep pure logic (math) separate (`splits`,
  `balances`, `recurring`).
- Coerce numbers with `Number(x) || 0` on write.

## Formatting / dates
- `formatINR`, `formatDate`, `formatShortDate`, `initialsFromName` — all in
  `utils/format.js`. Dates stored as ISO strings.

## Verifying changes
- No live simulator in most sessions. **Bundle to verify:**
  `npx expo export --platform ios` (and/or `android`). A clean "Bundled … N
  modules" with no errors means imports/resolution/syntax are sound.
- Remove unused imports (they don't error but keep the tree clean).

## Gotchas
- **Firebase v12** RN auth persistence needs `metro.config.js`
  `unstable_enablePackageExports = true`. Don't delete it.
- `initializeAuth` / `initializeFirestore` throw if called twice → both are
  wrapped in try/catch for fast refresh in `config/firebase.js`.
- Local notifications require a **dev build**, not Expo Go (SDK 53+).
