// Personal-log CRUD. These docs are PRIVATE to their owner: every query filters
// by userId === current uid, and Phase 9's Firestore rules enforce that a user
// can only read/write personalLogs where userId === their own uid. Roommates
// can never query another member's logs.
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export function subscribePersonalLogs(userId, cb, onError) {
  const q = query(collection(db, 'personalLogs'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError
  );
}

export async function addWeightLog(userId, { weight, date, note }) {
  return addDoc(collection(db, 'personalLogs'), {
    userId,
    weight: Number(weight),
    date: date ? new Date(date).toISOString() : new Date().toISOString(),
    note: note?.trim() || '',
    createdAt: serverTimestamp(),
  });
}

export async function updateWeightLog(id, patch) {
  const clean = { ...patch };
  if ('weight' in clean) clean.weight = Number(clean.weight);
  return updateDoc(doc(db, 'personalLogs', id), clean);
}

export async function deleteWeightLog(id) {
  return deleteDoc(doc(db, 'personalLogs', id));
}
