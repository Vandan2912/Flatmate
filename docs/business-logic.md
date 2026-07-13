# Business logic — the must-not-break code

This is the tricky math. All amounts are rupees; all splitting is paise-safe.

## Split computation — `services/splits.js`

`computeSplit({ splitType, amount, participants, values })` →
`[{ userId, amount }]` that **sums exactly to `amount`**.

| splitType | `values` shape | how |
|-----------|----------------|-----|
| `equal`   | (ignored) | `splitEqually(total, n)` — remainder paise go to earliest people |
| `unequal` | `{ uid: rupees }` | used as-is |
| `percent` | `{ uid: percent }` | `total * pct/100`, then `reconcile` |
| `shares`  | `{ uid: shareCount }` | `total * share/totalShares`, then `reconcile` |

- `reconcile(total, parts)` adds any rounding leftover to the **largest** share
  so the parts always sum to the total.
- `splitEqually(total, count)` in `utils/format.js` works in paise and
  distributes the remainder — e.g. ₹100÷3 → 33.34 / 33.33 / 33.33.
- `validateSplit(...)` blocks saving when unequal amounts ≠ total, percentages ≠
  100, or shares ≤ 0.

**Do not** replace these with naive `amount / n` float math — it drifts and
breaks balances.

## Balances — `services/balances.js`

### `computeNetBalances(expenses, settlements, memberIds) → { uid: net }`
Net for a user =
```
+ sum of amounts they PAID (expense.paidBy === uid)
- sum of their SHARE (their entry in expense.splitDetails)
+ settlements they RECEIVED (settlement.toUserId === uid)   … wait: see below
```
Exact settlement handling: a settlement `{from, to, amount}` does
`net[from] += amount` and `net[to] -= amount` (paying down a debt raises the
payer's net, lowers the receiver's).

**Draft expenses (`isDraft`) are skipped** — recurring drafts don't count until
confirmed.

Sign convention: **net > 0 ⇒ the household owes this user** (they are owed);
**net < 0 ⇒ this user owes.** `userSummary(net, uid)` turns that into
`{ state: 'owed'|'owes'|'settled', amount }`.

### `simplifyDebts(net) → [{ from, to, amount }]`
Greedy **min-cash-flow**: repeatedly match the largest creditor with the largest
debtor until everyone is zero. Produces the **minimum number of transactions**
(e.g. A owes B and B owes C collapses to a single A→C payment). This is what the
Balances screen shows as the settle-up plan.

### Consumed via `useBalances()` (`utils/useHouseholdData.js`)
Returns `{ net, simplified, summary, posted, … }` derived from live expenses +
settlements. Screens use this; they never recompute balances themselves.

## Recurring expenses — `services/recurring.js` + `services/expenses.js`
- Templates live on `households/{id}.recurring` (array).
- `nextOccurrence(dayOfMonth)` / `daysUntil` / `nextForCategory` drive the
  dashboard's upcoming dates and the reminders.
- A materialized draft is an `expenses` doc with `isDraft: true`; confirming it
  (AddExpense with `confirmDraft`) sets `isDraft: false` so it enters balances.

## Utilities threshold — `services/utilities.js`
`unitsStatus(units)` vs `FREE_UNITS_THRESHOLD` (200):
`none` (0) · `ok` (<85%) · `near` (≥85%) · `over` (≥200). Drives the gauge color
and alert copy on `UtilitiesScreen`.

## Where the tests are
The balance and split math were validated with standalone Node scripts during
development (chained-debt collapse, full-settlement = 0 txns, exact-sum rounding
for all 4 split types). If you change any of this, re-run equivalent checks —
there is no automated test suite wired into the repo yet.
