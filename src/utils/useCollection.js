// Generic live Firestore collection hook. Subscribes to a query scoped to the
// household and returns { data, loading, error }. Firestore's offline cache
// means this keeps working offline and resyncs automatically.
import { useEffect, useState, useRef } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

export function useHouseholdCollection(collectionName, householdId, extraConstraints = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // stringify constraints so the effect only re-runs on real changes
  const constraintsKey = JSON.stringify(
    extraConstraints.map((c) => c?._key || c?.type || '')
  );

  useEffect(() => {
    if (!householdId) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const q = query(
      collection(db, collectionName),
      where('householdId', '==', householdId),
      ...extraConstraints
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName, householdId, constraintsKey]);

  return { data, loading, error };
}
