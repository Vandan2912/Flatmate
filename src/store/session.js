// Global session store (Zustand). Holds the Firebase user, their Firestore
// profile, and their household. `init()` wires an onAuthStateChanged listener
// and loads the profile + household so the whole app can read session state.

import { create } from 'zustand';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { firebaseAuth, db, isFirebaseConfigured } from '../config/firebase';
import {
  getUserProfile,
  getHousehold,
  getHouseholdMembers,
  createUserProfile,
} from '../services/auth';

let unsubProfile = null;
let unsubHousehold = null;

export const useSession = create((set, get) => ({
  initializing: true,
  user: null, // firebase auth user
  profile: null, // users/{uid} doc
  household: null, // households/{id} doc
  members: [], // resolved member profiles
  firebaseReady: isFirebaseConfigured,

  init: () => {
    if (!isFirebaseConfigured) {
      set({ initializing: false, firebaseReady: false });
      return () => {};
    }
    const unsub = onAuthStateChanged(firebaseAuth, async (user) => {
      cleanupListeners();
      if (!user) {
        set({ user: null, profile: null, household: null, members: [], initializing: false });
        return;
      }
      set({ user });
      // Live-subscribe to the user's profile so household changes propagate.
      unsubProfile = onSnapshot(doc(db, 'users', user.uid), async (snap) => {
        if (!snap.exists()) {
          // Auth account exists but its profile doc doesn't (e.g. signup was
          // interrupted before createUserProfile ran) — self-heal so the user
          // isn't stuck with a null profile forever.
          await createUserProfile(user.uid, { name: user.email.split('@')[0], phone: '' });
          return;
        }
        const profile = { id: snap.id, ...snap.data() };
        set({ profile });
        await get().loadHousehold(profile?.householdId);
        set({ initializing: false });
      }, () => set({ initializing: false }));
    });
    return unsub;
  },

  loadHousehold: async (householdId) => {
    if (unsubHousehold) {
      unsubHousehold();
      unsubHousehold = null;
    }
    if (!householdId) {
      set({ household: null, members: [] });
      return;
    }
    unsubHousehold = onSnapshot(doc(db, 'households', householdId), async (snap) => {
      if (!snap.exists()) {
        set({ household: null, members: [] });
        return;
      }
      const household = { id: snap.id, ...snap.data() };
      const members = await getHouseholdMembers(household.memberIds || []);
      set({ household, members });
    });
  },

  refreshProfile: async () => {
    const user = get().user;
    if (!user) return;
    const profile = await getUserProfile(user.uid);
    set({ profile });
    await get().loadHousehold(profile?.householdId);
  },

  clear: () => {
    cleanupListeners();
    set({ user: null, profile: null, household: null, members: [] });
  },
}));

function cleanupListeners() {
  if (unsubProfile) {
    unsubProfile();
    unsubProfile = null;
  }
  if (unsubHousehold) {
    unsubHousehold();
    unsubHousehold = null;
  }
}
