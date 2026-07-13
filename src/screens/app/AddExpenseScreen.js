// Add / edit an expense with all four split types.
import React, { useState, useMemo, useLayoutEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import {
  Screen,
  AppText,
  Input,
  Button,
  Avatar,
  Chip,
} from '../../components/ui';
import { useSession } from '../../store/session';
import { EXPENSE_CATEGORIES, SPLIT_TYPES, categoryMeta } from '../../constants';
import { computeSplit, validateSplit } from '../../services/splits';
import { addExpense, updateExpense } from '../../services/expenses';
import { formatINR } from '../../utils/format';

const SPLIT_LABELS = [
  { key: SPLIT_TYPES.EQUAL, label: 'Equally' },
  { key: SPLIT_TYPES.UNEQUAL, label: 'Unequally' },
  { key: SPLIT_TYPES.PERCENT, label: 'By %' },
  { key: SPLIT_TYPES.SHARES, label: 'By shares' },
];

export default function AddExpenseScreen({ navigation, route }) {
  const editing = route.params?.expense;
  const prefill = route.params?.prefill; // from checklist/utilities auto-split
  const { colors, spacing } = useTheme();
  const { household, members, user } = useSession();

  const [amount, setAmount] = useState(
    editing ? String(editing.amount) : prefill?.amount ? String(prefill.amount) : ''
  );
  const [description, setDescription] = useState(
    editing?.description || prefill?.description || ''
  );
  const [category, setCategory] = useState(
    editing?.category || prefill?.category || 'Groceries'
  );
  const [paidBy, setPaidBy] = useState(editing?.paidBy || user?.uid);
  const [splitType, setSplitType] = useState(editing?.splitType || SPLIT_TYPES.EQUAL);
  const [participants, setParticipants] = useState(
    editing?.splitDetails?.map((s) => s.userId) || (household?.memberIds || [])
  );
  const [note, setNote] = useState(editing?.note || '');
  const [values, setValues] = useState(() => {
    // seed unequal/percent/shares editors from an existing expense
    const v = {};
    (editing?.splitDetails || []).forEach((s) => (v[s.userId] = String(s.amount)));
    return v;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    navigation.setOptions({ title: editing ? 'Edit Expense' : 'Add Expense' });
  }, [navigation, editing]);

  const memberById = useMemo(() => {
    const m = {};
    members.forEach((mem) => (m[mem.id] = mem));
    return m;
  }, [members]);

  const preview = useMemo(() => {
    if (!amount || !participants.length) return [];
    return computeSplit({
      splitType,
      amount,
      participants,
      values: numericValues(values),
    });
  }, [amount, participants, splitType, values]);

  const toggleParticipant = (id) => {
    setParticipants((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const save = async () => {
    setError('');
    const check = validateSplit({
      splitType,
      amount,
      participants,
      values: numericValues(values),
    });
    if (!check.ok) {
      setError(check.message);
      return;
    }
    const splitDetails = computeSplit({
      splitType,
      amount,
      participants,
      values: numericValues(values),
    });
    setSaving(true);
    try {
      const payload = {
        amount: Number(amount),
        description,
        category,
        paidBy,
        splitType,
        splitDetails,
        note,
        date: editing?.date || new Date().toISOString(),
      };
      // Confirming a recurring draft posts it (isDraft -> false) so it counts.
      if (route.params?.confirmDraft) payload.isDraft = false;
      if (editing) {
        await updateExpense(editing.id, payload);
      } else {
        await addExpense(household.id, payload);
      }
      navigation.goBack();
    } catch (e) {
      setError(e.message || 'Could not save expense.');
      setSaving(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Amount */}
          <View style={{ alignItems: 'center', paddingVertical: 4, marginBottom: spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <AppText mono style={{ fontSize: 40, color: colors.textFaint }}>₹</AppText>
              <Input
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
                placeholder="0"
                style={{
                  fontSize: 40,
                  fontFamily: 'IBMPlexMono_600SemiBold',
                  letterSpacing: -1,
                  borderWidth: 0,
                  backgroundColor: 'transparent',
                  minWidth: 120,
                  textAlign: 'center',
                  paddingVertical: 4,
                  marginBottom: 0,
                }}
              />
            </View>
            <Input
              placeholder="What for?"
              value={description}
              onChangeText={setDescription}
              style={{
                borderWidth: 0,
                backgroundColor: 'transparent',
                textAlign: 'center',
                fontSize: 14,
                marginBottom: 0,
                marginTop: 4,
              }}
            />
          </View>

          {/* Category */}
          <AppText variant="small" style={{ marginBottom: spacing.xs, color: colors.textMuted }}>
            Category
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md }}>
            {EXPENSE_CATEGORIES.map((c) => (
              <Chip
                key={c.key}
                label={c.key}
                active={category === c.key}
                color={colors.expenses}
                onPress={() => setCategory(c.key)}
              />
            ))}
          </View>

          {/* Paid by */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 14,
              paddingVertical: 12,
              paddingHorizontal: 14,
              marginBottom: spacing.md,
            }}
          >
            <AppText variant="small">Paid by</AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-end' }}>
              {members.map((m) => {
                const active = paidBy === m.id;
                return (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => setPaidBy(m.id)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      opacity: active ? 1 : 0.55,
                    }}
                  >
                    <Avatar name={m.name} size={24} userId={m.id} />
                    <AppText variant="small" style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}>
                      {m.id === user?.uid ? 'You' : m.name}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Split type — one segmented control, four equal-width segments */}
          <AppText
            variant="tiny"
            style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}
          >
            Split
          </AppText>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: colors.card,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 4,
              gap: 4,
              marginBottom: spacing.md,
            }}
          >
            {SPLIT_LABELS.map((s) => (
              <TouchableOpacity
                key={s.key}
                onPress={() => setSplitType(s.key)}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 9,
                  alignItems: 'center',
                  backgroundColor: splitType === s.key ? colors.expenses : 'transparent',
                }}
              >
                <AppText
                  variant="tiny"
                  color={splitType === s.key ? '#fff' : colors.textMuted}
                  style={{ fontFamily: splitType === s.key ? 'PlusJakartaSans_700Bold' : undefined }}
                >
                  {s.label}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>

          {/* Split editor */}
          <View style={{ marginBottom: spacing.md, gap: 8 }}>
            {members.map((m) => {
              const included = participants.includes(m.id);
              const share = preview.find((p) => p.userId === m.id);
              return (
                <View
                  key={m.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    backgroundColor: colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    opacity: included ? 1 : 0.5,
                  }}
                >
                  <Avatar name={m.name} size={26} userId={m.id} />
                  <AppText variant="small" style={{ flex: 1, fontFamily: 'PlusJakartaSans_600SemiBold' }}>
                    {m.id === user?.uid ? 'You' : m.name}
                  </AppText>

                  {splitType === SPLIT_TYPES.EQUAL ? (
                    <>
                      <TouchableOpacity
                        onPress={() => toggleParticipant(m.id)}
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: included ? colors.expenses : 'transparent',
                          borderWidth: included ? 0 : 2,
                          borderColor: colors.textFaint,
                        }}
                      >
                        {included && <Ionicons name="checkmark" size={13} color="#fff" />}
                      </TouchableOpacity>
                      <AppText mono variant="small" style={{ width: 54, textAlign: 'right' }}>
                        {included && share ? formatINR(share.amount, { decimals: true }) : '—'}
                      </AppText>
                    </>
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Input
                        value={values[m.id] || ''}
                        onChangeText={(t) => setValues((v) => ({ ...v, [m.id]: t }))}
                        keyboardType="decimal-pad"
                        placeholder={
                          splitType === SPLIT_TYPES.PERCENT
                            ? '%'
                            : splitType === SPLIT_TYPES.SHARES
                            ? 'shares'
                            : '₹'
                        }
                        style={{ width: 90, textAlign: 'right', marginBottom: 0, paddingVertical: 8 }}
                      />
                      {splitType !== SPLIT_TYPES.UNEQUAL && share && (
                        <AppText variant="tiny" style={{ marginLeft: 6, width: 60 }}>
                          {formatINR(share.amount)}
                        </AppText>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
            <SplitFooter
              splitType={splitType}
              amount={amount}
              participants={participants}
              values={numericValues(values)}
            />
          </View>

          {/* Note */}
          <Input
            label="Note (optional)"
            placeholder="Anything to remember"
            value={note}
            onChangeText={setNote}
            multiline
          />

          {error ? (
            <AppText variant="small" color={colors.danger} style={{ marginBottom: spacing.md }}>
              {error}
            </AppText>
          ) : null}

          <Button title={editing ? 'Save changes' : 'Add expense'} onPress={save} loading={saving} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

// Live "how it adds up" line so the user sees whether it balances.
function SplitFooter({ splitType, amount, participants, values }) {
  const { colors, spacing } = useTheme();
  const total = Number(amount) || 0;
  let text = '';
  let ok = true;
  if (splitType === SPLIT_TYPES.UNEQUAL) {
    const sum = participants.reduce((a, id) => a + (Number(values[id]) || 0), 0);
    ok = Math.abs(sum - total) < 0.01;
    text = `${formatINR(sum)} of ${formatINR(total)} assigned`;
  } else if (splitType === SPLIT_TYPES.PERCENT) {
    const sum = participants.reduce((a, id) => a + (Number(values[id]) || 0), 0);
    ok = Math.abs(sum - 100) < 0.1;
    text = `${sum}% of 100% assigned`;
  } else if (splitType === SPLIT_TYPES.SHARES) {
    const sum = participants.reduce((a, id) => a + (Number(values[id]) || 0), 0);
    text = `${sum} share${sum === 1 ? '' : 's'} total`;
  } else {
    text = `Split equally between ${participants.length}`;
  }
  return (
    <AppText
      variant="tiny"
      color={ok ? colors.textMuted : colors.danger}
      style={{ marginTop: spacing.sm, textAlign: 'right' }}
    >
      {text}
    </AppText>
  );
}

function numericValues(values) {
  const out = {};
  Object.entries(values).forEach(([k, v]) => (out[k] = Number(v) || 0));
  return out;
}
