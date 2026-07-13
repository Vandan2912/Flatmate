# Setup, run & verify

## Prerequisites
- Node 18+ (project built on Node 22), npm.
- A Firebase project (free Spark plan is fine).
- For notifications: a **dev build** (EAS or local) — Expo Go can't fire local
  notifications on SDK 53+.

## 1. Install
```bash
cd flatsync
npm install
```

## 2. Firebase project
In https://console.firebase.google.com:
- Create a project.
- **Add a Web app**, copy the config object.
- **Authentication → Sign-in method → Email/Password → Enable.**
- **Firestore Database → Create** (production mode).

## 3. Environment
```bash
cp .env.example .env
```
Fill in from your Firebase web config:
```
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
```
If `.env` is missing/empty, the app shows a friendly **SetupNeeded** screen
instead of crashing. Restart the bundler after editing `.env`.

## 4. Deploy security rules  (do this — enforces privacy)
```bash
npm install -g firebase-tools
firebase login
firebase use <your-project-id>
firebase deploy --only firestore:rules
```
See [security.md](security.md).

## 5. Run
```bash
npx expo start
# press i / a for simulators, or scan in a dev build
```

## 6. Verify a change (no simulator needed)
```bash
npx expo export --platform ios       # and/or android
```
A clean `iOS Bundled … (N modules)` with no error lines means imports,
resolution, and syntax are all sound. This is the standard verification used
throughout development. Export output can be deleted afterward.

## Scripts (package.json)
- `npm run start` · `npm run ios` · `npm run android` · `npm run web`

## Known runtime notes
- **Local notifications:** dev build only (not Expo Go).
- **Offline:** Firestore `persistentLocalCache` is enabled — the app works
  offline and resyncs; an OfflineBanner shows when disconnected.
- **First real-device run** is where to catch runtime-only issues (e.g. a rule
  that's stricter in practice than expected); bundling can't catch those.
