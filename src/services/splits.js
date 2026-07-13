// Split computation for the four Splitwise split types. Every function returns
// splitDetails = [{ userId, amount }] whose amounts sum EXACTLY to the total
// (paise-safe), so balances never drift.
import { round2, splitEqually } from '../utils/format';
import { SPLIT_TYPES } from '../constants';

// Distribute any rounding remainder so parts sum exactly to `total`.
function reconcile(total, parts) {
  // parts: [{ userId, amount }]. Adjust the largest part by the leftover.
  const sum = round2(parts.reduce((a, p) => a + p.amount, 0));
  const diff = round2(total - sum);
  if (Math.abs(diff) >= 0.01 && parts.length) {
    // add the difference to the participant with the biggest share
    let idx = 0;
    for (let i = 1; i < parts.length; i++) if (parts[i].amount > parts[idx].amount) idx = i;
    parts[idx] = { ...parts[idx], amount: round2(parts[idx].amount + diff) };
  }
  return parts;
}

export function computeSplit({ splitType, amount, participants, values }) {
  const total = round2(Number(amount) || 0);
  const ids = participants.filter(Boolean);
  if (!ids.length) return [];

  switch (splitType) {
    case SPLIT_TYPES.EQUAL: {
      const parts = splitEqually(total, ids.length);
      return ids.map((userId, i) => ({ userId, amount: parts[i] }));
    }
    case SPLIT_TYPES.UNEQUAL: {
      // values: { userId: rupeeAmount }
      const parts = ids.map((userId) => ({
        userId,
        amount: round2(Number(values?.[userId]) || 0),
      }));
      return parts;
    }
    case SPLIT_TYPES.PERCENT: {
      // values: { userId: percent }
      const parts = ids.map((userId) => ({
        userId,
        amount: round2((total * (Number(values?.[userId]) || 0)) / 100),
      }));
      return reconcile(total, parts);
    }
    case SPLIT_TYPES.SHARES: {
      // values: { userId: shareCount }
      const totalShares = ids.reduce((a, id) => a + (Number(values?.[id]) || 0), 0);
      if (totalShares <= 0) {
        const parts = splitEqually(total, ids.length);
        return ids.map((userId, i) => ({ userId, amount: parts[i] }));
      }
      const parts = ids.map((userId) => ({
        userId,
        amount: round2((total * (Number(values?.[userId]) || 0)) / totalShares),
      }));
      return reconcile(total, parts);
    }
    default:
      return [];
  }
}

// Validate a split before saving. Returns { ok, message }.
export function validateSplit({ splitType, amount, participants, values }) {
  const total = round2(Number(amount) || 0);
  if (!total || total <= 0) return { ok: false, message: 'Enter a valid amount.' };
  if (!participants.filter(Boolean).length)
    return { ok: false, message: 'Select at least one person to split with.' };

  if (splitType === SPLIT_TYPES.UNEQUAL) {
    const sum = round2(
      participants.reduce((a, id) => a + (Number(values?.[id]) || 0), 0)
    );
    if (Math.abs(sum - total) >= 0.01)
      return {
        ok: false,
        message: `Amounts add up to ₹${sum}, but should equal ₹${total}.`,
      };
  }
  if (splitType === SPLIT_TYPES.PERCENT) {
    const sum = round2(
      participants.reduce((a, id) => a + (Number(values?.[id]) || 0), 0)
    );
    if (Math.abs(sum - 100) >= 0.1)
      return { ok: false, message: `Percentages add up to ${sum}%, should be 100%.` };
  }
  if (splitType === SPLIT_TYPES.SHARES) {
    const sum = participants.reduce((a, id) => a + (Number(values?.[id]) || 0), 0);
    if (sum <= 0) return { ok: false, message: 'Assign at least one share.' };
  }
  return { ok: true };
}
