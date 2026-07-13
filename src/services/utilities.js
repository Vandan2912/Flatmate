// Utility-reading CRUD + Gruha Jyothi helpers.
//
// A reading = { type: 'electricity'|'water', units, amount, cycleStart, cycleEnd }.
// For electricity we also track units against the 200 free-units/month threshold
// (Karnataka Gruha Jyothi). Water readings usually carry only an amount.
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { FREE_UNITS_THRESHOLD } from '../constants';

export async function addReading(householdId, reading) {
  return addDoc(collection(db, 'utilityReadings'), {
    householdId,
    type: reading.type,
    units: Number(reading.units) || 0,
    amount: Number(reading.amount) || 0,
    cycleStart: reading.cycleStart || monthStartISO(),
    cycleEnd: reading.cycleEnd || monthEndISO(),
    note: reading.note?.trim() || '',
    createdAt: serverTimestamp(),
  });
}

export async function updateReading(id, patch) {
  return updateDoc(doc(db, 'utilityReadings', id), patch);
}

export async function deleteReading(id) {
  return deleteDoc(doc(db, 'utilityReadings', id));
}

export function monthStartISO(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
}
export function monthEndISO(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString();
}

// Status of electricity units against the free threshold.
export function unitsStatus(units) {
  const pct = units / FREE_UNITS_THRESHOLD;
  if (units <= 0) return { level: 'none', pct: 0 };
  if (units >= FREE_UNITS_THRESHOLD) return { level: 'over', pct: 1 };
  if (pct >= 0.85) return { level: 'near', pct };
  return { level: 'ok', pct };
}

// The "current" reading for a type = the one whose cycle contains today, else
// the most recent by cycleEnd.
export function currentReading(readings, type) {
  const list = readings
    .filter((r) => r.type === type)
    .sort((a, b) => new Date(b.cycleEnd) - new Date(a.cycleEnd));
  return list[0] || null;
}
