// Local notification scheduling via expo-notifications. We reschedule reminders
// from the user's current data whenever it changes (see useReminders). All
// reminders are on-device scheduled notifications — no server needed. Each
// reminder carries a `kind` in its data so we can clear/replace just that group.
//
// Reminders:
//   - rent-due: a few days before each recurring Rent item's dayOfMonth
//   - bill-entry: on each recurring Electricity/Water item's dayOfMonth
//   - settlement: if the user still owes/ is owed after X days
//   - restock: monthly nudge for grocery items flagged isRecurring
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { nextOccurrence } from './recurring';

// Foreground behaviour: show the alert banner.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestPermissions() {
  if (!Device.isDevice) return false; // simulators can't receive push
  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== 'granted') {
    const res = await Notifications.requestPermissionsAsync();
    status = res.status;
  }
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  return status === 'granted';
}

export async function getPermissionStatus() {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

// Cancel every reminder we scheduled, then callers re-add the current set.
export async function clearAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

async function scheduleAt(date, { title, body, kind }) {
  // Guard: only schedule future dates.
  if (!(date instanceof Date) || date.getTime() <= Date.now() + 5000) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data: { kind } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
    },
  });
}

// Rebuild all reminders from current data + user prefs. Returns count scheduled.
export async function syncReminders({
  recurring = [],
  summary,
  groceries = [],
  prefs = {},
  reminderHour = 9,
}) {
  await clearAllReminders();
  let count = 0;

  const atHour = (d, hour = reminderHour) => {
    const x = new Date(d);
    x.setHours(hour, 0, 0, 0);
    return x;
  };

  // Rent due — 3 days before the next occurrence.
  if (prefs.rentDue !== false) {
    for (const r of recurring.filter((x) => x.category === 'Rent')) {
      const due = nextOccurrence(r.dayOfMonth);
      const remindAt = atHour(new Date(due.getTime() - 3 * 24 * 3600 * 1000));
      const id = await scheduleAt(remindAt, {
        title: '🏠 Rent due soon',
        body: `${r.description || 'Rent'} is due on ${due.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.`,
        kind: 'rent-due',
      });
      if (id) count++;
    }
  }

  // Recurring bill entry — on the day, prompt to log the reading/bill.
  if (prefs.billEntry !== false) {
    for (const r of recurring.filter((x) => ['Electricity', 'Water'].includes(x.category))) {
      const due = nextOccurrence(r.dayOfMonth);
      const id = await scheduleAt(atHour(due), {
        title: '⚡ Log this cycle’s bill',
        body: `Time to add the ${r.category.toLowerCase()} bill for the flat.`,
        kind: 'bill-entry',
      });
      if (id) count++;
    }
  }

  // Pending settlement — nudge in 3 days if there's an unresolved balance.
  if (prefs.settlement !== false && summary && summary.state !== 'settled') {
    const remindAt = atHour(new Date(Date.now() + 3 * 24 * 3600 * 1000));
    const id = await scheduleAt(remindAt, {
      title: '💸 Pending settlement',
      body:
        summary.state === 'owes'
          ? `You still owe money in the flat. Settle up when you can.`
          : `You're still owed money in the flat.`,
      kind: 'settlement',
    });
    if (id) count++;
  }

  // Restock — monthly nudge for recurring grocery items (batched into one).
  if (prefs.restock !== false) {
    const recItems = groceries.filter((g) => g.isRecurring);
    if (recItems.length) {
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1, 1);
      const names = recItems.slice(0, 3).map((g) => g.name).join(', ');
      const id = await scheduleAt(atHour(nextMonth), {
        title: '🛒 Restock reminder',
        body: `Check if you need to restock: ${names}${recItems.length > 3 ? '…' : ''}.`,
        kind: 'restock',
      });
      if (id) count++;
    }
  }

  return count;
}
