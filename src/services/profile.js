// Profile updates for the current user.
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export async function updateProfile(uid, { name, phone }) {
  const patch = {};
  if (name !== undefined) patch.name = name.trim();
  if (phone !== undefined) patch.phone = (phone || '').trim();
  return updateDoc(doc(db, 'users', uid), patch);
}
