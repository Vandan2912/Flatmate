// Grocery-list CRUD. Shared per household. `checked` marks bought; `isRecurring`
// flags restock items that Phase 8 reminds about.
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export async function addGroceryItem(householdId, { name, category, isRecurring }) {
  return addDoc(collection(db, 'groceryItems'), {
    householdId,
    name: name.trim(),
    category: category || 'Other',
    checked: false,
    isRecurring: !!isRecurring,
    createdAt: serverTimestamp(),
  });
}

export async function toggleChecked(id, checked) {
  return updateDoc(doc(db, 'groceryItems', id), { checked: !checked });
}

export async function toggleRecurring(id, isRecurring) {
  return updateDoc(doc(db, 'groceryItems', id), { isRecurring: !isRecurring });
}

export async function removeGroceryItem(id) {
  return deleteDoc(doc(db, 'groceryItems', id));
}
