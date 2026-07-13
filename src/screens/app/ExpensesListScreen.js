// Expenses tab home: activity feed of expenses + settlements, filterable, with
// a header showing balance and quick links to Balances / Summary / Utilities.
import React, { useMemo, useState } from 'react';
import { View, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import {
  Screen,
  AppText,
  Card,
  Avatar,
  Chip,
  EmptyState,
  Loading,
} from '../../components/ui';
import { useSession } from '../../store/session';
import { useBalances } from '../../utils/useHouseholdData';
import { formatINR, formatShortDate } from '../../utils/format';
import { categoryMeta, EXPENSE_CATEGORIES } from '../../constants';

export default function ExpensesListScreen({ navigation }) {
  const { colors, spacing } = useTheme();
  const { members, user } = useSession();
  const { expenses, settlements, summary, loading } = useBalances();
  const [catFilter, setCatFilter] = useState(null);
  const [personFilter, setPersonFilter] = useState(null);

  const memberById = useMemo(() => {
    const m = {};
    members.forEach((mem) => (m[mem.id] = mem));
    return m;
  }, [members]);
  const nameOf = (id) => (id === user?.uid ? 'You' : memberById[id]?.name || 'Someone');

  // Merge expenses + settlements into one chronological feed.
  const feed = useMemo(() => {
    const items = [];
    for (const e of expenses) {
      items.push({ kind: 'expense', ...e, ts: new Date(e.date).getTime() });
    }
    for (const s of settlements) {
      items.push({ kind: 'settlement', ...s, ts: new Date(s.date).getTime() });
    }
    let filtered = items;
    if (catFilter) filtered = filtered.filter((i) => i.kind === 'expense' && i.category === catFilter);
    if (personFilter)
      filtered = filtered.filter((i) =>
        i.kind === 'expense'
          ? i.paidBy === personFilter || (i.splitDetails || []).some((s) => s.userId === personFilter)
          : i.fromUserId === personFilter || i.toUserId === personFilter
      );
    return filtered.sort((a, b) => b.ts - a.ts);
  }, [expenses, settlements, catFilter, personFilter]);

  const drafts = expenses.filter((e) => e.isDraft);

  if (loading) {
    return (
      <Screen>
        <SafeAreaView style={{ flex: 1 }}>
          <Loading label="Loading expenses…" />
        </SafeAreaView>
      </Screen>
    );
  }

  return (
    <Screen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Header */}
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <AppText variant="title" style={{ flex: 1 }}>
              Expenses
            </AppText>
            <TouchableOpacity onPress={() => navigation.navigate('Recurring')}>
              <Ionicons name="repeat-outline" size={24} color={colors.text} style={{ marginRight: spacing.md }} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Utilities')}>
              <Ionicons name="flash-outline" size={24} color={colors.text} style={{ marginRight: spacing.md }} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('MonthlySummary')}>
              <Ionicons name="pie-chart-outline" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Balance + actions row */}
          <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.md }}>
            <Card
              style={{ flex: 1 }}
              onPress={() => navigation.navigate('Balances')}
            >
              <AppText variant="tiny">
                {summary.state === 'settled' ? 'Balance' : summary.state === 'owes' ? 'You owe' : 'You are owed'}
              </AppText>
              <AppText
                variant="heading"
                color={
                  summary.state === 'owes'
                    ? colors.danger
                    : summary.state === 'owed'
                    ? colors.success
                    : colors.text
                }
              >
                {summary.state === 'settled' ? 'Settled' : formatINR(summary.amount)}
              </AppText>
              <AppText variant="tiny" color={colors.accent} style={{ marginTop: 2, fontWeight: '700' }}>
                View balances ›
              </AppText>
            </Card>
            <TouchableOpacity
              onPress={() => navigation.navigate('Balances')}
              style={{
                width: 56,
                borderRadius: 16,
                backgroundColor: colors.accent,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="swap-horizontal" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Draft banner */}
        {drafts.length > 0 && (
          <TouchableOpacity
            onPress={() => navigation.navigate('AddExpense', { expense: drafts[0], confirmDraft: true })}
            style={{
              marginHorizontal: spacing.lg,
              marginTop: spacing.md,
              backgroundColor: colors.warningSoft,
              borderRadius: 12,
              padding: spacing.md,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Ionicons name="time" size={18} color={colors.warning} />
            <AppText variant="small" color={colors.warning} style={{ marginLeft: spacing.sm, flex: 1, fontWeight: '600' }}>
              {drafts.length} recurring {drafts.length === 1 ? 'entry' : 'entries'} to review
            </AppText>
            <Ionicons name="chevron-forward" size={16} color={colors.warning} />
          </TouchableOpacity>
        )}

        {/* Filters */}
        <View style={{ height: 52, paddingTop: spacing.md }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.lg, alignItems: 'center' }}
          >
            <Chip label="All" active={!catFilter && !personFilter} onPress={() => { setCatFilter(null); setPersonFilter(null); }} />
            {members.map((m) => (
              <Chip key={m.id} label={nameOf(m.id)} active={personFilter === m.id} onPress={() => setPersonFilter(personFilter === m.id ? null : m.id)} />
            ))}
            {EXPENSE_CATEGORIES.map((c) => (
              <Chip key={c.key} label={c.key} active={catFilter === c.key} onPress={() => setCatFilter(catFilter === c.key ? null : c.key)} />
            ))}
          </ScrollView>
        </View>

        {/* Feed */}
        <FlatList
          data={feed}
          keyExtractor={(item) => item.kind + item.id}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 100 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Ionicons name="receipt-outline" size={44} color={colors.textFaint} />}
              title="No expenses yet"
              subtitle="Tap + to add your first shared expense."
            />
          }
          renderItem={({ item }) =>
            item.kind === 'expense' ? (
              <ExpenseRow item={item} nameOf={nameOf} onPress={() => navigation.navigate('ExpenseDetail', { id: item.id })} userId={user?.uid} />
            ) : (
              <SettlementRow item={item} nameOf={nameOf} />
            )
          }
        />

        {/* FAB */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('AddExpense')}
          style={{
            position: 'absolute',
            right: spacing.lg,
            bottom: spacing.xl,
            backgroundColor: colors.accent,
            width: 60,
            height: 60,
            borderRadius: 30,
            alignItems: 'center',
            justifyContent: 'center',
            elevation: 6,
          }}
        >
          <Ionicons name="add" size={32} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
    </Screen>
  );
}

function ExpenseRow({ item, nameOf, onPress, userId }) {
  const { colors, spacing } = useTheme();
  const meta = categoryMeta(item.category);
  const myShare = (item.splitDetails || []).find((s) => s.userId === userId)?.amount || 0;
  const iPaid = item.paidBy === userId;
  // lent = you paid and others owe you; borrowed = you owe the payer
  const lent = iPaid ? item.amount - myShare : 0;
  const borrowed = !iPaid ? myShare : 0;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md }}>
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            backgroundColor: meta.color + '22',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={meta.icon} size={20} color={meta.color} />
        </View>
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <AppText variant="body" style={{ fontWeight: '600' }} numberOfLines={1}>
            {item.description || item.category}
          </AppText>
          <AppText variant="tiny">
            {nameOf(item.paidBy)} paid {formatINR(item.amount)} · {formatShortDate(item.date)}
            {item.isDraft ? ' · draft' : ''}
          </AppText>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          {lent > 0 ? (
            <>
              <AppText variant="tiny" color={colors.success}>you lent</AppText>
              <AppText variant="small" color={colors.success} style={{ fontWeight: '700' }}>
                {formatINR(lent)}
              </AppText>
            </>
          ) : borrowed > 0 ? (
            <>
              <AppText variant="tiny" color={colors.danger}>you owe</AppText>
              <AppText variant="small" color={colors.danger} style={{ fontWeight: '700' }}>
                {formatINR(borrowed)}
              </AppText>
            </>
          ) : (
            <AppText variant="tiny">not involved</AppText>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

function SettlementRow({ item, nameOf }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md }}>
      <View
        style={{
          width: 42,
          height: 42,
          borderRadius: 12,
          backgroundColor: colors.successSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name="checkmark-circle" size={22} color={colors.success} />
      </View>
      <View style={{ flex: 1, marginLeft: spacing.md }}>
        <AppText variant="body" style={{ fontWeight: '600' }}>
          {nameOf(item.fromUserId)} paid {nameOf(item.toUserId)}
        </AppText>
        <AppText variant="tiny">Settlement · {formatShortDate(item.date)}</AppText>
      </View>
      <AppText variant="small" style={{ fontWeight: '700' }}>
        {formatINR(item.amount)}
      </AppText>
    </View>
  );
}
