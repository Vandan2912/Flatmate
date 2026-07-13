// Expense + settlement + recurring CRUD.
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  serverTimestamp,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { generateInviteCode } from '../constants';

export async function addExpense(householdId, expense) {
  return addDoc(collection(db, 'expenses'), {
    householdId,
    amount: Number(expense.amount),
    description: expense.description?.trim() || '',
    category: expense.category,
    paidBy: expense.paidBy,
    splitType: expense.splitType,
    splitDetails: expense.splitDetails, // [{userId, amount}]
    date: expense.date ? new Date(expense.date).toISOString() : new Date().toISOString(),
    note: expense.note?.trim() || '',
    receiptUrl: expense.receiptUrl || null,
    isRecurring: !!expense.isRecurring,
    isDraft: !!expense.isDraft, // recurring drafts await confirmation
    recurringId: expense.recurringId || null,
    createdAt: serverTimestamp(),
  });
}

export async function updateExpense(expenseId, patch) {
  return updateDoc(doc(db, 'expenses', expenseId), patch);
}

export async function deleteExpense(expenseId) {
  return deleteDoc(doc(db, 'expenses', expenseId));
}

// Confirm a recurring draft -> it becomes a posted expense that counts.
export async function confirmDraft(expenseId, patch = {}) {
  return updateDoc(doc(db, 'expenses', expenseId), { ...patch, isDraft: false });
}

export async function recordSettlement(householdId, { fromUserId, toUserId, amount }) {
  return addDoc(collection(db, 'settlements'), {
    householdId,
    fromUserId,
    toUserId,
    amount: Number(amount),
    date: new Date().toISOString(),
    createdAt: serverTimestamp(),
  });
}

export async function deleteSettlement(settlementId) {
  return deleteDoc(doc(db, 'settlements', settlementId));
}

// --- Recurring templates live on the household doc ---
export async function addRecurringTemplate(householdId, template) {
  const entry = {
    id: generateInviteCode(), // reuse as a random id
    category: template.category,
    description: template.description,
    amount: Number(template.amount),
    dayOfMonth: Number(template.dayOfMonth) || 1,
    splitType: template.splitType || 'equal',
    paidBy: template.paidBy,
    lastGeneratedMonth: null, // "YYYY-MM" of the last draft created
  };
  await updateDoc(doc(db, 'households', householdId), {
    recurring: arrayUnion(entry),
  });
  return entry;
}

export async function setRecurringTemplates(householdId, recurring) {
  await updateDoc(doc(db, 'households', householdId), { recurring });
}
