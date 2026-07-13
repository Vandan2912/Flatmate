// Convenience hooks that assemble household data for screens. Keeps Firestore
// query wiring out of the components.
import { useMemo } from 'react';
import { useHouseholdCollection } from './useCollection';
import { useSession } from '../store/session';
import {
  computeNetBalances,
  simplifyDebts,
  userSummary,
} from '../services/balances';

export function useExpenses() {
  const { household } = useSession();
  return useHouseholdCollection('expenses', household?.id);
}

export function useSettlements() {
  const { household } = useSession();
  return useHouseholdCollection('settlements', household?.id);
}

export function useChecklist() {
  const { household } = useSession();
  return useHouseholdCollection('checklistItems', household?.id);
}

export function useGroceries() {
  const { household } = useSession();
  return useHouseholdCollection('groceryItems', household?.id);
}

export function useUtilities() {
  const { household } = useSession();
  return useHouseholdCollection('utilityReadings', household?.id);
}

// Everything the balances/dashboard needs, derived once.
export function useBalances() {
  const { household, user } = useSession();
  const { data: expenses, loading: le } = useExpenses();
  const { data: settlements, loading: ls } = useSettlements();

  return useMemo(() => {
    const memberIds = household?.memberIds || [];
    const posted = expenses.filter((e) => !e.isDraft);
    const net = computeNetBalances(posted, settlements, memberIds);
    const simplified = simplifyDebts(net);
    const summary = userSummary(net, user?.uid);
    return {
      loading: le || ls,
      expenses,
      posted,
      settlements,
      net,
      simplified,
      summary,
    };
  }, [expenses, settlements, household?.memberIds, user?.uid, le, ls]);
}

// Checklist progress: overall + per-category, counting only items visible to
// the current user (shared items + their own personal items).
export function useChecklistProgress() {
  const { user } = useSession();
  const { data: items, loading } = useChecklist();

  return useMemo(() => {
    const visible = items.filter(
      (i) => !i.isPersonal || i.ownerId === user?.uid
    );
    const done = visible.filter((i) => i.status === 'Done').length;
    const byCategory = {};
    for (const i of visible) {
      const c = (byCategory[i.category] = byCategory[i.category] || { total: 0, done: 0 });
      c.total++;
      if (i.status === 'Done') c.done++;
    }
    return { loading, total: visible.length, done, byCategory, items: visible };
  }, [items, user?.uid, loading]);
}
