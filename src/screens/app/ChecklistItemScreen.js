// Add / edit a checklist item. Handles shared vs personal, status, assignee,
// estimated/actual cost, and the "split this cost" handoff to Add Expense.
import React, { useState, useLayoutEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, Input, Button, Card, Avatar, Chip } from '../../components/ui';
import { useSession } from '../../store/session';
import { useChecklist } from '../../utils/useHouseholdData';
import {
  addChecklistItem,
  updateChecklistItem,
  deleteChecklistItem,
  markExpenseCreated,
} from '../../services/checklist';
import { CHECKLIST_STATUSES, CHECKLIST_SEED } from '../../constants';
import { formatINR } from '../../utils/format';

const CATEGORIES = Array.from(new Set(CHECKLIST_SEED.map((i) => i.category)));

export default function ChecklistItemScreen({ navigation, route }) {
  const { colors, spacing } = useTheme();
  const { user, members, household } = useSession();
  const { data: items } = useChecklist();
  const editing = route.params?.id ? items.find((i) => i.id === route.params.id) : null;
  const defaultPersonal = route.params?.defaultPersonal || false;

  const [title, setTitle] = useState(editing?.title || '');
  const [category, setCategory] = useState(editing?.category || (defaultPersonal ? 'Personal Items' : 'Admin'));
  const [isPersonal, setIsPersonal] = useState(editing ? editing.isPersonal : defaultPersonal);
  const [status, setStatus] = useState(editing?.status || 'Not started');
  const [assignedTo, setAssignedTo] = useState(
    editing && !editing.isPersonal ? editing.assignedTo : 'shared'
  );
  const [estimatedCost, setEstimatedCost] = useState(
    editing?.estimatedCost ? String(editing.estimatedCost) : ''
  );
  const [actualCost, setActualCost] = useState(
    editing?.actualCost ? String(editing.actualCost) : ''
  );
  const [saving, setSaving] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: editing ? 'Edit item' : 'Add item',
      headerRight: () =>
        editing ? (
          <TouchableOpacity onPress={onDelete}>
            <Ionicons name="trash-outline" size={22} color={colors.danger} />
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, editing]);

  const onDelete = () => {
    Alert.alert('Delete item?', '', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteChecklistItem(editing.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const save = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title,
        category,
        isPersonal,
        ownerId: isPersonal ? user.uid : null,
        assignedTo: isPersonal ? user.uid : assignedTo,
        status,
        estimatedCost,
        actualCost,
      };
      if (editing) await updateChecklistItem(editing.id, payload);
      else await addChecklistItem(household.id, payload);
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  // Hand off to Add Expense pre-filled with this item's actual cost, then flag
  // the item so we don't offer to split it again.
  const splitCost = async () => {
    const amt = Number(actualCost) || Number(estimatedCost) || 0;
    if (amt <= 0) {
      Alert.alert('Add a cost first', 'Enter the actual cost to split it as an expense.');
      return;
    }
    if (editing) await markExpenseCreated(editing.id);
    // AddExpense lives in the Expenses tab's stack, so navigate across tabs.
    navigation.navigate('Expenses', {
      screen: 'AddExpense',
      params: {
        prefill: {
          amount: amt,
          description: title,
          category: 'Household Items',
        },
      },
    });
  };

  const canSplit = !isPersonal && (Number(actualCost) > 0 || Number(estimatedCost) > 0);

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Input label="Item" placeholder="e.g. Washing machine" value={title} onChangeText={setTitle} />

          {/* Shared / Personal */}
          {!editing && (
            <>
              <AppText variant="small" style={{ marginBottom: spacing.xs, fontWeight: '600', color: colors.textMuted }}>Type</AppText>
              <View style={{ flexDirection: 'row', marginBottom: spacing.md }}>
                <Chip label="Shared" active={!isPersonal} onPress={() => setIsPersonal(false)} />
                <Chip label="Personal (private)" active={isPersonal} onPress={() => setIsPersonal(true)} />
              </View>
            </>
          )}

          {/* Category */}
          <AppText variant="small" style={{ marginBottom: spacing.xs, fontWeight: '600', color: colors.textMuted }}>Category</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md }}>
            {CATEGORIES.map((c) => (
              <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
            ))}
          </View>

          {/* Status */}
          <AppText variant="small" style={{ marginBottom: spacing.xs, fontWeight: '600', color: colors.textMuted }}>Status</AppText>
          <View style={{ flexDirection: 'row', marginBottom: spacing.md }}>
            {CHECKLIST_STATUSES.map((s) => (
              <Chip key={s} label={s} active={status === s} onPress={() => setStatus(s)} />
            ))}
          </View>

          {/* Assignee (shared only) */}
          {!isPersonal && (
            <>
              <AppText variant="small" style={{ marginBottom: spacing.xs, fontWeight: '600', color: colors.textMuted }}>Assigned to</AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md }}>
                <Chip label="Anyone" active={assignedTo === 'shared'} onPress={() => setAssignedTo('shared')} />
                {members.map((m) => (
                  <Chip
                    key={m.id}
                    label={m.id === user?.uid ? 'You' : m.name}
                    active={assignedTo === m.id}
                    onPress={() => setAssignedTo(m.id)}
                  />
                ))}
              </View>
            </>
          )}

          {/* Costs */}
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Input label="Estimated ₹" placeholder="0" value={estimatedCost} onChangeText={setEstimatedCost} keyboardType="decimal-pad" />
            </View>
            <View style={{ flex: 1 }}>
              <Input label="Actual ₹" placeholder="0" value={actualCost} onChangeText={setActualCost} keyboardType="decimal-pad" />
            </View>
          </View>

          {/* Split as expense */}
          {canSplit && (
            <Card style={{ marginBottom: spacing.md, backgroundColor: colors.accentSoft, borderColor: colors.accent + '33' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="cash" size={20} color={colors.accent} />
                <AppText variant="small" style={{ marginLeft: spacing.sm, flex: 1, fontWeight: '600' }}>
                  Split {formatINR(Number(actualCost) || Number(estimatedCost))} with the flat
                </AppText>
              </View>
              <AppText variant="tiny" style={{ marginTop: 4 }}>
                Creates a shared expense in the Expenses tab.
                {editing?.expenseCreated ? ' (Already split once.)' : ''}
              </AppText>
              <Button title="Create split expense" variant="soft" onPress={splitCost} style={{ marginTop: spacing.md }} />
            </Card>
          )}

          <Button title={editing ? 'Save' : 'Add item'} onPress={save} loading={saving} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
