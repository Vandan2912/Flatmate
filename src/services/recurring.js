// Recurring-expense helpers. A recurring template lives on the household as
// `recurring: [{ id, category, description, amount, dayOfMonth, splitType }]`.
// The dashboard uses these to show the next rent / electricity due date; Phase 3
// materialises them into draft expenses each cycle.

export function nextOccurrence(dayOfMonth, from = new Date()) {
  const day = Math.min(Math.max(1, dayOfMonth || 1), 28);
  const candidate = new Date(from.getFullYear(), from.getMonth(), day);
  if (candidate < startOfDay(from)) {
    // already passed this month -> next month
    return new Date(from.getFullYear(), from.getMonth() + 1, day);
  }
  return candidate;
}

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function daysUntil(date, from = new Date()) {
  const ms = startOfDay(date) - startOfDay(from);
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

// Find the soonest upcoming recurring item of a given category, if any.
export function nextForCategory(recurring = [], category) {
  const items = recurring.filter((r) => r.category === category);
  if (!items.length) return null;
  const withDates = items.map((r) => ({
    ...r,
    date: nextOccurrence(r.dayOfMonth),
  }));
  withDates.sort((a, b) => a.date - b.date);
  return withDates[0];
}
