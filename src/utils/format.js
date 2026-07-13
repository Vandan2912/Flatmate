// Formatting helpers. Currency is fixed to INR with Indian digit grouping
// (e.g. ₹1,50,000). We avoid relying on Intl for the grouping because RN's
// Hermes engine historically ships without full ICU, so we group manually.

export function groupIndian(numStr) {
  // numStr: integer part as a string (no sign, no decimals)
  if (numStr.length <= 3) return numStr;
  const last3 = numStr.slice(-3);
  const rest = numStr.slice(0, -3);
  // group the remaining digits in pairs
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return grouped + ',' + last3;
}

export function formatINR(amount, { decimals = false } = {}) {
  const n = Number(amount) || 0;
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  const rounded = decimals ? abs.toFixed(2) : Math.round(abs).toString();
  const [intPart, decPart] = rounded.split('.');
  const grouped = groupIndian(intPart);
  return `${sign}₹${grouped}${decPart ? '.' + decPart : ''}`;
}

// Money helpers — we store paise-free rupee amounts as numbers but round
// carefully to avoid floating drift when splitting.
export function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

// Split `total` across `count` people as evenly as possible, distributing any
// leftover paise to the first people so the parts always sum to `total`.
export function splitEqually(total, count) {
  if (count <= 0) return [];
  const base = Math.floor((total * 100) / count); // in paise
  let remainder = Math.round(total * 100) - base * count;
  const parts = [];
  for (let i = 0; i < count; i++) {
    let paise = base + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder--;
    parts.push(paise / 100);
  }
  return parts;
}

export function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function initialsFromName(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}
