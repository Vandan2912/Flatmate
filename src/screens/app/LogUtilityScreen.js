// Log or edit a utility bill (electricity/water). On save it offers to create a
// split expense (equal 3-way by default, editable in the Add Expense screen).
import React, { useState, useLayoutEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, Input, Button, Card, Chip } from '../../components/ui';
import { useSession } from '../../store/session';
import { addReading, updateReading, deleteReading, monthStartISO, monthEndISO } from '../../services/utilities';
import { FREE_UNITS_THRESHOLD } from '../../constants';
import { formatINR } from '../../utils/format';

export default function LogUtilityScreen({ navigation, route }) {
  const { colors, spacing } = useTheme();
  const { household } = useSession();
  const editing = route.params?.reading;
  const [type, setType] = useState(route.params?.type || editing?.type || 'electricity');
  const [units, setUnits] = useState(editing?.units ? String(editing.units) : '');
  const [amount, setAmount] = useState(editing?.amount ? String(editing.amount) : '');
  const [saving, setSaving] = useState(false);

  const isElec = type === 'electricity';

  useLayoutEffect(() => {
    navigation.setOptions({
      title: editing ? 'Edit bill' : 'Log bill',
      headerRight: () =>
        editing ? (
          <TouchableOpacity
            onPress={() =>
              Alert.alert('Delete bill?', '', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: async () => { await deleteReading(editing.id); navigation.goBack(); } },
              ])
            }
          >
            <Ionicons name="trash-outline" size={22} color={colors.danger} />
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, editing]);

  const save = async (thenSplit) => {
    if (!amount && !units) return;
    setSaving(true);
    try {
      const payload = {
        type,
        units: isElec ? Number(units) || 0 : 0,
        amount: Number(amount) || 0,
        cycleStart: editing?.cycleStart || monthStartISO(),
        cycleEnd: editing?.cycleEnd || monthEndISO(),
      };
      if (editing) await updateReading(editing.id, payload);
      else await addReading(household.id, payload);

      if (thenSplit && Number(amount) > 0) {
        navigation.replace('AddExpense', {
          prefill: {
            amount: Number(amount),
            description: `${isElec ? 'Electricity' : 'Water'} bill`,
            category: isElec ? 'Electricity' : 'Water',
          },
        });
      } else {
        navigation.goBack();
      }
    } finally {
      setSaving(false);
    }
  };

  const overLimit = isElec && Number(units) > FREE_UNITS_THRESHOLD;

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          {/* Type */}
          <AppText variant="small" style={{ marginBottom: spacing.xs, fontWeight: '600', color: colors.textMuted }}>Utility</AppText>
          <View style={{ flexDirection: 'row', marginBottom: spacing.lg }}>
            <Chip label="⚡ Electricity" active={isElec} onPress={() => setType('electricity')} />
            <Chip label="💧 Water" active={!isElec} onPress={() => setType('water')} />
          </View>

          {isElec && (
            <>
              <Input
                label={`Units consumed this cycle`}
                placeholder="e.g. 185"
                value={units}
                onChangeText={setUnits}
                keyboardType="decimal-pad"
              />
              {overLimit && (
                <AppText variant="tiny" color={colors.danger} style={{ marginTop: -8, marginBottom: spacing.md }}>
                  Over the {FREE_UNITS_THRESHOLD}-unit free limit — you'll be billed for the excess.
                </AppText>
              )}
            </>
          )}

          <Input
            label="Bill amount ₹"
            placeholder="e.g. 900"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />

          {Number(amount) > 0 && (
            <Card style={{ backgroundColor: colors.accentSoft, borderColor: colors.accent + '33', marginBottom: spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="people" size={18} color={colors.accent} />
                <AppText variant="small" style={{ marginLeft: spacing.sm, fontWeight: '600' }}>
                  Split {formatINR(Number(amount))} with the flat?
                </AppText>
              </View>
              <AppText variant="tiny" style={{ marginTop: 4 }}>
                Creates a shared expense, split equally by default (you can adjust it next).
              </AppText>
            </Card>
          )}

          <Button
            title={Number(amount) > 0 ? 'Save & split as expense' : 'Save bill'}
            onPress={() => save(Number(amount) > 0)}
            loading={saving}
          />
          {Number(amount) > 0 && (
            <Button title="Just save, don't split" variant="ghost" onPress={() => save(false)} style={{ marginTop: spacing.sm }} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
