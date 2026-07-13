// Keeps on-device reminders in sync with the user's household data + prefs.
// Mounted once inside the app shell. Debounced so rapid Firestore updates don't
// thrash the scheduler.
import { useEffect, useRef } from 'react';
import { useSession } from '../store/session';
import { useNotifPrefs } from '../store/notificationPrefs';
import { useBalances, useGroceries } from './useHouseholdData';
import { syncReminders } from '../services/notifications';

export function useReminders() {
  const { household } = useSession();
  const prefs = useNotifPrefs();
  const { summary, loading: balLoading } = useBalances();
  const { data: groceries } = useGroceries();
  const timer = useRef(null);

  const recurring = household?.recurring || [];

  useEffect(() => {
    if (!prefs.loaded) return;
    // If the master switch is off, clear everything once.
    if (!prefs.enabled) {
      syncReminders({ recurring: [], summary: null, groceries: [], prefs, reminderHour: prefs.reminderHour });
      return;
    }
    if (balLoading) return;

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      syncReminders({
        recurring,
        summary,
        groceries,
        prefs,
        reminderHour: prefs.reminderHour,
      }).catch(() => {});
    }, 800);

    return () => timer.current && clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    prefs.enabled,
    prefs.loaded,
    prefs.rentDue,
    prefs.billEntry,
    prefs.settlement,
    prefs.restock,
    prefs.reminderHour,
    JSON.stringify(recurring),
    summary?.state,
    summary?.amount,
    groceries.filter((g) => g.isRecurring).length,
    balLoading,
  ]);
}
