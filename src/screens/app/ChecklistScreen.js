// Move-in checklist. Toggle between Shared items and My personal items.
// Grouped by category with progress bars; tap a row to edit, tap the status
// dot to cycle Not started -> Bought -> Done.
import React, { useMemo, useState } from 'react';
import { View, ScrollView, TouchableOpacity, SectionList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import {
  Screen,
  AppText,
  ProgressBar,
  Loading,
  EmptyState,
  withAlpha,
} from '../../components/ui';
import { useSession } from '../../store/session';
import { useChecklist } from '../../utils/useHouseholdData';
import { updateChecklistItem } from '../../services/checklist';
import { formatINR } from '../../utils/format';
import { CHECKLIST_STATUSES } from '../../constants';

export default function ChecklistScreen({ navigation }) {
  const { colors, spacing } = useTheme();
  const { user, members } = useSession();
  const { data: items, loading } = useChecklist();
  const [view, setView] = useState('shared'); // 'shared' | 'personal'

  const nameOf = (id) =>
    id === 'shared' ? 'Shared' : id === user?.uid ? 'You' : members.find((m) => m.id === id)?.name || '';

  const visible = useMemo(() => {
    if (view === 'shared') return items.filter((i) => !i.isPersonal);
    return items.filter((i) => i.isPersonal && i.ownerId === user?.uid);
  }, [items, view, user?.uid]);

  const sections = useMemo(() => {
    const byCat = {};
    for (const i of visible) (byCat[i.category] = byCat[i.category] || []).push(i);
    return Object.entries(byCat).map(([category, data]) => {
      const done = data.filter((d) => d.status === 'Done').length;
      return { title: category, data, done, total: data.length };
    });
  }, [visible]);

  const overall = {
    done: visible.filter((i) => i.status === 'Done').length,
    total: visible.length,
  };

  const cycleStatus = (item) => {
    const idx = CHECKLIST_STATUSES.indexOf(item.status);
    const next = CHECKLIST_STATUSES[(idx + 1) % CHECKLIST_STATUSES.length];
    updateChecklistItem(item.id, { status: next });
  };

  if (loading) return <Screen><SafeAreaView style={{ flex: 1 }}><Loading label="Loading checklist…" /></SafeAreaView></Screen>;

  return (
    <Screen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <AppText variant="title" style={{ flex: 1 }}>Move-in</AppText>
            <TouchableOpacity
              onPress={() => navigation.navigate('AddChecklistItem', { defaultPersonal: view === 'personal' })}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: withAlpha(colors.checklist, 0.16),
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 999,
              }}
            >
              <Ionicons name="add" size={18} color={colors.checklist} />
              <AppText variant="small" color={colors.checklist} style={{ marginLeft: 2 }}>Add</AppText>
            </TouchableOpacity>
          </View>

          {/* Overall progress */}
          <View style={{ marginTop: spacing.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <AppText variant="small">{view === 'shared' ? 'Shared setup' : 'Your personal items'}</AppText>
              <AppText variant="small" color={colors.checklist} mono>
                {overall.done}/{overall.total} done
              </AppText>
            </View>
            <ProgressBar value={overall.done} total={overall.total} color={colors.checklist} />
          </View>

          {/* Toggle */}
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: colors.card,
              borderRadius: 12,
              padding: 4,
              marginTop: spacing.lg,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            {[
              { key: 'shared', label: 'Shared', icon: 'people' },
              { key: 'personal', label: 'My items', icon: 'person' },
            ].map((t) => (
              <TouchableOpacity
                key={t.key}
                onPress={() => setView(t.key)}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingVertical: 10,
                  borderRadius: 9,
                  backgroundColor: view === t.key ? colors.checklist : 'transparent',
                }}
              >
                <Ionicons name={t.icon} size={16} color={view === t.key ? '#0E1016' : colors.textMuted} />
                <AppText variant="small" color={view === t.key ? '#0E1016' : colors.textMuted} style={{ marginLeft: 6 }}>
                  {t.label}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
          {view === 'personal' && (
            <AppText variant="tiny" style={{ marginTop: spacing.sm }}>
              <Ionicons name="lock-closed" size={11} /> Private to you — roommates can't see these.
            </AppText>
          )}
        </View>

        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
          stickySectionHeadersEnabled={false}
          ListEmptyComponent={
            <EmptyState
              icon={<Ionicons name="checkbox-outline" size={44} color={colors.textFaint} />}
              title="No items yet"
              subtitle="Tap Add to create your first checklist item."
            />
          }
          renderSectionHeader={({ section }) => (
            <View style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <AppText variant="subheading" style={{ flex: 1 }}>{section.title}</AppText>
                <AppText variant="tiny" color={colors.checklist} mono>{section.done}/{section.total}</AppText>
              </View>
              <View style={{ marginTop: 6 }}>
                <ProgressBar value={section.done} total={section.total} color={colors.checklist} />
              </View>
            </View>
          )}
          renderItem={({ item }) => (
            <ChecklistRow
              item={item}
              onCycle={() => cycleStatus(item)}
              onPress={() => navigation.navigate('ChecklistItemDetail', { id: item.id })}
              assignee={nameOf(item.assignedTo)}
            />
          )}
        />
      </SafeAreaView>
    </Screen>
  );
}

function ChecklistRow({ item, onCycle, onPress, assignee }) {
  const { colors } = useTheme();
  const cost = item.actualCost || item.estimatedCost;
  const done = item.status === 'Done';
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 12,
          paddingVertical: 11,
          paddingHorizontal: 12,
          marginBottom: 8,
        }}
      >
        <TouchableOpacity
          onPress={onCycle}
          hitSlop={10}
          style={{
            width: 20,
            height: 20,
            borderRadius: 6,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: done ? colors.checklist : 'transparent',
            borderWidth: done ? 0 : 2,
            borderColor: colors.textFaint,
          }}
        >
          {done && <Ionicons name="checkmark" size={13} color="#0E1016" />}
        </TouchableOpacity>
        <AppText
          variant="small"
          style={{
            flex: 1,
            fontFamily: done ? undefined : 'PlusJakartaSans_600SemiBold',
            textDecorationLine: done ? 'line-through' : 'none',
            color: done ? colors.textMuted : colors.text,
          }}
        >
          {item.title}
          {!item.isPersonal && assignee !== 'Shared' ? ` · ${assignee}` : ''}
        </AppText>
        {cost && !done ? (
          <View style={{ backgroundColor: withAlpha(colors.expenses, 0.16), paddingVertical: 3, paddingHorizontal: 7, borderRadius: 999 }}>
            <AppText mono style={{ fontSize: 11, color: colors.expenses }}>{formatINR(cost)}</AppText>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}
