# Security & privacy

Source of truth: **`firestore.rules`** (deployed to Firebase). The UI mirrors
these rules but the rules are the real enforcement — keep them in sync.

## Guarantees

1. **`personalLogs` are owner-only.** Read/create/update/delete all require
   `resource.data.userId == request.auth.uid`. No household member can query or
   read another member's weight logs. This is the app's hard privacy promise.
2. **Household-scoped data** (`expenses`, `settlements`, `checklistItems`,
   `groceryItems`, `utilityReadings`) is readable/writable **only by members** of
   the doc's `householdId`, checked against the household's `memberIds`.
3. **User profiles:** you may write only your own (`users/{uid}` where
   `uid == auth.uid`); you may read a roommate's profile only if you share a
   household (needed to show names/avatars) — never write it.
4. **Households:** any signed-in user may *read* (needed to look up an invite
   code when joining); members may update (edit recurring, etc.); a joining user
   may add themselves to `memberIds`; only `ownerId` may delete.
5. **Default deny** for anything not matched.

## Helper functions in the rules
- `isSignedIn()`, `uid()`
- `isMemberOf(householdId)` — reads the household doc, checks `uid in memberIds`
- `inMyHousehold(data)` — membership check for a doc's `householdId` field

> Note: membership checks do a `get()` on the household doc per evaluated doc.
> Fine for a small flat app; if collections grow large, consider caching
> membership on a custom claim.

## Deploying rules

```bash
npm install -g firebase-tools
firebase login
firebase use <your-project-id>
firebase deploy --only firestore:rules
```

`firebase.json` points at `firestore.rules` and `firestore.indexes.json`
(indexes are empty — every query is single-field, so no composite index needed).

## When you add a collection or query
1. Add the matching `match /<collection>/{id} { … }` block.
2. Household-scoped → gate on `inMyHousehold(...)`. Private → gate on the owner's
   `userId`/`uid`.
3. Keep queries single-field where possible; if you add a composite query,
   add the index to `firestore.indexes.json` and redeploy.
4. Never loosen `personalLogs`.

## Secrets
- Firebase web config comes from `.env` (see `.env.example`), injected via
  `app.config.js` → `extra`. `.env` is gitignored. (Web Firebase config isn't a
  true secret, but keep it out of the repo anyway.)
