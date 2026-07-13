// Manage recurring expense templates (Rent, Electricity, Water, etc.) stored on
// the household. The dashboard and reminders read these; here users add/remove
// them and set the day of month + amount.
import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, Card, Input, Button, Chip, Divider, EmptyState } from '../../components/ui';
import { useSession } from '../../store/session';
import { addRecurringTemplate, setRecurringTemplates } from '../../services/expenses';
import { EXPENSE_CATEGORIES } from '../../constants';
import { formatINR } from '../../utils/format';
import { nextOccurrence } from '../../services/recurring';

export default function RecurringScreen() {
  const { colors, spacing } = useTheme();
  const { household, user } = useSession();
  const recurring = household?.recurring || [];

  const [category, setCategory] = useState('Rent');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [dayOfMonth, setDayOfMonth] = useState('1');
  const [saving, setSaving] = useState(false);

  const add = async () => {
    if (!Number(amount)) return;
    setSaving(true);
    try {
      await addRecurringTemplate(household.id, {
        category,
        description: description || category,
        amount: Number(amount),
        dayOfMonth: Number(dayOfMonth) || 1,
        splitType: 'equal',
        paidBy: user.uid,
      });
      setDescription('');
      setAmount('');
    } finally {
      setSaving(false);
    }
  };

  const remove = (entry) => {
    Alert.alert('Remove recurring item?', '', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => setRecurringTemplates(household.id, recurring.filter((r) => r.id !== entry.id)),
      },
    ]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <AppText variant="tiny" style={{ marginBottom: spacing.md }}>
          Set up monthly expenses like Rent and Electricity so they show on your dashboard and remind you each cycle.
        </AppText>

        {/* Existing */}
        {recurring.length === 0 ? (
          <Card style={{ marginBottom: spacing.lg }}>
            <EmptyState
              icon={<Ionicons name="repeat" size={40} color={colors.textFaint} />}
              title="No recurring items"
              subtitle="Add one below — e.g. Rent on the 5th."
            />
          </Card>
        ) : (
          <Card style={{ marginBottom: spacing.lg }}>
            {recurring.map((r, i) => (
              <View key={r.id}>
                {i > 0 && <Divider />}
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm }}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="body" style={{ fontWeight: '600' }}>
                      {r.description} · {formatINR(r.amount)}
                    </AppText>
                    <AppText variant="tiny">
                      {r.category} · every month on day {r.dayOfMonth} · next {nextOccurrence(r.dayOfMonth).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </AppText>
                  </View>
                  <TouchableOpacity onPress={() => remove(r)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </Card>
        )}

        {/* Add form */}
        <AppText variant="subheading" style={{ marginBottom: spacing.sm }}>Add recurring</AppText>
        <Card>
          <AppText variant="small" style={{ marginBottom: spacing.xs, fontWeight: '600', color: colors.textMuted }}>Category</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md }}>
            {EXPENSE_CATEGORIES.filter((c) => ['Rent', 'Electricity', 'Water', 'Internet', 'Gas'].includes(c.key)).map((c) => (
              <Chip key={c.key} label={c.key} active={category === c.key} onPress={() => setCategory(c.key)} />
            ))}
          </View>
          <Input label="Description" placeholder={category} value={description} onChangeText={setDescription} />
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ flex: 2 }}>
              <Input label="Amount ₹" placeholder="0" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
            </View>
            <View style={{ flex: 1 }}>
              <Input label="Day of month" placeholder="1" value={dayOfMonth} onChangeText={setDayOfMonth} keyboardType="number-pad" />
            </View>
          </View>
          <Button title="Add recurring item" onPress={add} loading={saving} />
        </Card>
      </ScrollView>
    </Screen>
  );
}
