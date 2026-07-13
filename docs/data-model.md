# Data model (Firestore)

All collections are top-level. Household-scoped docs carry a `householdId`
field; personal docs carry a `userId` field. This flat structure keeps security
rules simple (see [security.md](security.md)) and every query single-field
(no composite indexes needed).

## Collections

### `households/{householdId}`
```js
{
  name: string,
  inviteCode: string,          // 6 chars, no ambiguous letters
  memberIds: string[],         // 2–6 uids; source of truth for member count
  ownerId: string,             // creator; only one who can delete
  recurring: [                 // recurring expense templates (see below)
    { id, category, description, amount, dayOfMonth, splitType, paidBy,
      lastGeneratedMonth }
  ],
  createdAt: Timestamp,
}
```

### `users/{userId}`  (doc id === Firebase Auth uid)
```js
{ name: string, phone: string, householdId: string | null, createdAt: Timestamp }
```

### `expenses/{expenseId}`
```js
{
  householdId: string,
  amount: number,              // rupees
  description: string,
  category: string,            // one of EXPENSE_CATEGORIES keys
  paidBy: string,              // uid
  splitType: 'equal'|'unequal'|'percent'|'shares',
  splitDetails: [{ userId, amount }],  // MUST sum to `amount`
  date: string,                // ISO
  note: string,
  receiptUrl: string | null,   // field wired; no picker UI yet
  isRecurring: boolean,
  isDraft: boolean,            // recurring drafts: excluded from balances until confirmed
  recurringId: string | null,
  createdAt: Timestamp,
}
```

### `settlements/{settlementId}`
```js
{ householdId, fromUserId, toUserId, amount, date /*ISO*/, createdAt }
```
A settlement means `fromUserId` paid `toUserId`. It raises fromUser's net and
lowers toUser's net (see [business-logic.md](business-logic.md)).

### `checklistItems/{itemId}`
```js
{
  householdId, category, title,
  assignedTo: 'shared' | userId,
  status: 'Not started' | 'Bought' | 'Done',
  estimatedCost: number, actualCost: number,
  isPersonal: boolean,          // true = private to ownerId
  ownerId: string | null,       // set iff isPersonal
  expenseCreated: boolean,      // true once its cost was split into an expense
  createdAt,
}
```
Personal items are cloned per member at household creation / on join. They are
still `householdId`-scoped in rules but the UI only ever shows an owner their own.

### `utilityReadings/{readingId}`
```js
{ householdId, type: 'electricity'|'water', units: number, amount: number,
  cycleStart /*ISO*/, cycleEnd /*ISO*/, note, createdAt }
```
`units` is tracked vs the 200 free-unit Gruha Jyothi threshold (electricity).

### `groceryItems/{itemId}`
```js
{ householdId, name, category, checked: boolean, isRecurring: boolean, createdAt }
```

### `personalLogs/{logId}`  — PRIVATE
```js
{ userId: string, weight: number, date /*ISO*/, note: string, createdAt }
```
**Only the owner may read/write.** Never queried by household. Enforced in
`firestore.rules`.

## Relationships

```
households 1───* users        (users.householdId → households.id)
households 1───* expenses / settlements / checklistItems / utilityReadings / groceryItems
users      1───* personalLogs (private)
```

## Seed data
On `createHousehold` (`services/auth.js`) we batch-write the seeded checklist
(shared items once, personal items per member) and grocery starter list from
`src/constants/index.js`. On `joinHousehold` a new member gets their own personal
checklist copies.
