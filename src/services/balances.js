// Balance + debt-simplification engine (the Splitwise core).
//
// Given a household's expenses and settlements, we compute each member's net
// position, then reduce it to the minimum set of "who pays whom" transactions.
//
// Net position of a user =
//     (sum of amounts they PAID on expenses)
//   - (sum of their SHARE across all expenses)
//   + (settlements they RECEIVED)      // money in
//   - (settlements they PAID)          // money out
//
// A positive net means the household owes them; negative means they owe.

import { round2 } from '../utils/format';

// Compute net balance per userId. Returns { [userId]: number }.
export function computeNetBalances(expenses = [], settlements = [], memberIds = []) {
  const net = {};
  memberIds.forEach((id) => (net[id] = 0));

  for (const exp of expenses) {
    if (exp.isDraft) continue; // unconfirmed recurring drafts don't count yet
    const paidBy = exp.paidBy;
    if (paidBy in net) net[paidBy] = round2(net[paidBy] + Number(exp.amount || 0));
    for (const part of exp.splitDetails || []) {
      if (part.userId in net) {
        net[part.userId] = round2(net[part.userId] - Number(part.amount || 0));
      }
    }
  }

  for (const s of settlements) {
    // fromUser paid toUser: fromUser's debt decreases (net goes up),
    // toUser received money (net goes down).
    if (s.fromUserId in net) net[s.fromUserId] = round2(net[s.fromUserId] + Number(s.amount || 0));
    if (s.toUserId in net) net[s.toUserId] = round2(net[s.toUserId] - Number(s.amount || 0));
  }

  return net;
}

// Debt simplification: turn net balances into the fewest transactions.
// Classic greedy min-cash-flow — repeatedly match the biggest creditor with the
// biggest debtor. Returns [{ from, to, amount }].
export function simplifyDebts(net) {
  const creditors = []; // { id, amount>0 }
  const debtors = []; // { id, amount>0 } (owed)
  for (const [id, bal] of Object.entries(net)) {
    const b = round2(bal);
    if (b > 0.009) creditors.push({ id, amount: b });
    else if (b < -0.009) debtors.push({ id, amount: -b });
  }
  // sort descending so we always settle the largest imbalances first
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions = [];
  let ci = 0;
  let di = 0;
  while (ci < creditors.length && di < debtors.length) {
    const credit = creditors[ci];
    const debt = debtors[di];
    const amount = round2(Math.min(credit.amount, debt.amount));
    if (amount > 0) {
      transactions.push({ from: debt.id, to: credit.id, amount });
    }
    credit.amount = round2(credit.amount - amount);
    debt.amount = round2(debt.amount - amount);
    if (credit.amount <= 0.009) ci++;
    if (debt.amount <= 0.009) di++;
  }
  return transactions;
}

// What the current user owes / is owed overall (their net).
export function userSummary(net, userId) {
  const bal = round2(net[userId] || 0);
  if (Math.abs(bal) < 0.01) return { state: 'settled', amount: 0 };
  if (bal > 0) return { state: 'owed', amount: bal }; // you are owed
  return { state: 'owes', amount: -bal }; // you owe
}

// Pairwise net between the current user and each other member, derived from the
// simplified transactions so the UI shows the minimal settle-up plan.
export function userTransactions(simplified, userId) {
  const youOwe = simplified.filter((t) => t.from === userId); // you -> someone
  const owedToYou = simplified.filter((t) => t.to === userId); // someone -> you
  return { youOwe, owedToYou };
}
