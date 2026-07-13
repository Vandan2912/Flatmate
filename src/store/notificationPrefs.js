// Notification preference store (Zustand) with AsyncStorage persistence.
// Toggles map to the reminder kinds in services/notifications.js.
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@flatsync/notifPrefs';

const DEFAULTS = {
  enabled: false, // master switch — flips true once permission granted
  rentDue: true,
  billEntry: true,
  settlement: true,
  restock: true,
  reminderHour: 9,
};

export const useNotifPrefs = create((set, get) => ({
  ...DEFAULTS,
  loaded: false,

  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) set({ ...DEFAULTS, ...JSON.parse(raw), loaded: true });
      else set({ loaded: true });
    } catch {
      set({ loaded: true });
    }
  },

  update: async (patch) => {
    const next = { ...get(), ...patch };
    set(patch);
    const { loaded, load, update, ...persist } = next;
    await AsyncStorage.setItem(KEY, JSON.stringify(persist));
  },
}));
