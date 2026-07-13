// Auth + household service. Wraps Firebase Auth and Firestore reads/writes for
// users and households. Email/password auth; phone is stored on the profile.

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  writeBatch,
} from 'firebase/firestore';
import { firebaseAuth, db } from '../config/firebase';
import {
  generateInviteCode,
  CHECKLIST_SEED,
  GROCERY_SEED,
  HOUSEHOLD_MAX,
} from '../constants';

export async function signUp({ email, password }) {
  const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
  return cred.user;
}

export async function signIn({ email, password }) {
  const cred = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
  return cred.user;
}

export async function signOut() {
  await fbSignOut(firebaseAuth);
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function createUserProfile(uid, { name, phone }) {
  const profile = {
    name: name.trim(),
    phone: (phone || '').trim(),
    householdId: null,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', uid), profile);
  return { id: uid, ...profile };
}

export async function getHousehold(householdId) {
  if (!householdId) return null;
  const snap = await getDoc(doc(db, 'households', householdId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getHouseholdMembers(memberIds = []) {
  const members = await Promise.all(memberIds.map((id) => getUserProfile(id)));
  return members.filter(Boolean);
}

// Create a household, seed its checklist + grocery list, and link the creator.
// The household is created and committed first (and only then linked/seeded)
// because the security rules for checklistItems/groceryItems check membership
// by reading the household doc — which must already exist to pass that check.
export async function createHousehold(uid, { name }) {
  const inviteCode = generateInviteCode();
  const householdRef = doc(collection(db, 'households'));

  await setDoc(householdRef, {
    name: name.trim(),
    inviteCode,
    memberIds: [uid],
    ownerId: uid,
    createdAt: serverTimestamp(),
  });

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', uid), { householdId: householdRef.id });
  seedChecklist(batch, householdRef.id, [uid]);
  seedGroceries(batch, householdRef.id);
  await batch.commit();

  return householdRef.id;
}

export async function joinHousehold(uid, { inviteCode }) {
  const q = query(
    collection(db, 'households'),
    where('inviteCode', '==', inviteCode.trim().toUpperCase())
  );
  const snap = await getDocs(q);
  if (snap.empty) throw new Error('No household found with that code.');

  const household = snap.docs[0];
  const data = household.data();
  if ((data.memberIds || []).includes(uid)) {
    // already a member — just link and return
    await updateDoc(doc(db, 'users', uid), { householdId: household.id });
    return household.id;
  }
  if ((data.memberIds || []).length >= HOUSEHOLD_MAX) {
    throw new Error(`This household is full (max ${HOUSEHOLD_MAX} members).`);
  }

  // Commit membership first — checklistItems create rules read the household
  // doc to verify membership, so uid must already be in memberIds by the time
  // the seed batch runs (see createHousehold for the same reasoning).
  await updateDoc(household.ref, { memberIds: arrayUnion(uid) });

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', uid), { householdId: household.id });
  // give the new member their own personal checklist copies
  seedPersonalChecklist(batch, household.id, uid);
  await batch.commit();
  return household.id;
}

export async function leaveHousehold(uid, householdId) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'households', householdId), {
    memberIds: arrayRemove(uid),
  });
  batch.update(doc(db, 'users', uid), { householdId: null });
  await batch.commit();
}

// --- seeding helpers ---
function seedChecklist(batch, householdId, memberIds) {
  CHECKLIST_SEED.forEach((item) => {
    if (item.scope === 'shared') {
      const ref = doc(collection(db, 'checklistItems'));
      batch.set(ref, {
        householdId,
        category: item.category,
        title: item.title,
        assignedTo: 'shared',
        status: 'Not started',
        estimatedCost: 0,
        actualCost: 0,
        isPersonal: false,
        ownerId: null,
        createdAt: serverTimestamp(),
      });
    } else {
      memberIds.forEach((mid) => addPersonalItem(batch, householdId, mid, item));
    }
  });
}

function seedPersonalChecklist(batch, householdId, uid) {
  CHECKLIST_SEED.filter((i) => i.scope === 'personal').forEach((item) =>
    addPersonalItem(batch, householdId, uid, item)
  );
}

function addPersonalItem(batch, householdId, uid, item) {
  const ref = doc(collection(db, 'checklistItems'));
  batch.set(ref, {
    householdId,
    category: item.category,
    title: item.title,
    assignedTo: uid,
    status: 'Not started',
    estimatedCost: 0,
    actualCost: 0,
    isPersonal: true,
    ownerId: uid,
    createdAt: serverTimestamp(),
  });
}

function seedGroceries(batch, householdId) {
  GROCERY_SEED.forEach((g) => {
    const ref = doc(collection(db, 'groceryItems'));
    batch.set(ref, {
      householdId,
      name: g.name,
      category: g.category,
      checked: false,
      isRecurring: g.isRecurring,
      createdAt: serverTimestamp(),
    });
  });
}
