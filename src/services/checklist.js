// Checklist CRUD. Items are either shared (assignedTo === 'shared') or personal
// (isPersonal === true, ownerId === a userId). Personal items are private in the
// UI and enforced by Firestore security rules in Phase 9.
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export async function addChecklistItem(householdId, item) {
  return addDoc(collection(db, 'checklistItems'), {
    householdId,
    category: item.category,
    title: item.title.trim(),
    assignedTo: item.isPersonal ? item.ownerId : item.assignedTo || 'shared',
    status: item.status || 'Not started',
    estimatedCost: Number(item.estimatedCost) || 0,
    actualCost: Number(item.actualCost) || 0,
    isPersonal: !!item.isPersonal,
    ownerId: item.isPersonal ? item.ownerId : null,
    // marks that a split expense was already created from this item, so we
    // don't offer to create a duplicate.
    expenseCreated: false,
    createdAt: serverTimestamp(),
  });
}

export async function updateChecklistItem(itemId, patch) {
  const clean = { ...patch };
  if ('estimatedCost' in clean) clean.estimatedCost = Number(clean.estimatedCost) || 0;
  if ('actualCost' in clean) clean.actualCost = Number(clean.actualCost) || 0;
  return updateDoc(doc(db, 'checklistItems', itemId), clean);
}

export async function deleteChecklistItem(itemId) {
  return deleteDoc(doc(db, 'checklistItems', itemId));
}

export async function markExpenseCreated(itemId) {
  return updateDoc(doc(db, 'checklistItems', itemId), { expenseCreated: true });
}
