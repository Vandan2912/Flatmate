// Add / edit a private weight-log entry.
import React, { useState, useLayoutEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, Input, Button } from '../../components/ui';
import { useSession } from '../../store/session';
import { addWeightLog, updateWeightLog, deleteWeightLog } from '../../services/personal';
import { formatDate } from '../../utils/format';

export default function AddWeightScreen({ navigation, route }) {
  const { colors, spacing } = useTheme();
  const { user } = useSession();
  const editing = route.params?.log;
  const [weight, setWeight] = useState(editing?.weight ? String(editing.weight) : '');
  const [note, setNote] = useState(editing?.note || '');
  const [date] = useState(editing?.date || new Date().toISOString());
  const [saving, setSaving] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: editing ? 'Edit entry' : 'Log weight',
      headerRight: () =>
        editing ? (
          <TouchableOpacity
            onPress={() =>
              Alert.alert('Delete entry?', '', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: async () => { await deleteWeightLog(editing.id); navigation.goBack(); } },
              ])
            }
          >
            <Ionicons name="trash-outline" size={22} color={colors.danger} />
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, editing]);

  const save = async () => {
    const w = Number(weight);
    if (!w || w <= 0) {
      Alert.alert('Enter a valid weight', 'Please enter your weight in kg.');
      return;
    }
    setSaving(true);
    try {
      if (editing) await updateWeightLog(editing.id, { weight: w, note });
      else await addWeightLog(user.uid, { weight: w, note, date });
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'center', marginVertical: spacing.lg }}>
            <AppText variant="small">Weight (kg)</AppText>
            <Input
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              placeholder="0"
              autoFocus
              style={{
                fontSize: 40,
                fontWeight: '800',
                textAlign: 'center',
                borderWidth: 0,
                backgroundColor: 'transparent',
                minWidth: 140,
              }}
            />
            <AppText variant="tiny">{formatDate(date)}</AppText>
          </View>

          <Input
            label="Note (optional)"
            placeholder="e.g. after gym, morning"
            value={note}
            onChangeText={setNote}
            multiline
          />

          <Button title={editing ? 'Save' : 'Add entry'} onPress={save} loading={saving} style={{ marginTop: spacing.md }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
