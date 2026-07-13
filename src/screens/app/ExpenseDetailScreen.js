// View a single expense: full split breakdown, edit, delete.
import React, { useMemo, useLayoutEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import {
  Screen,
  AppText,
  Card,
  Avatar,
  Button,
  Divider,
  Loading,
} from '../../components/ui';
import { useSession } from '../../store/session';
import { useExpenses } from '../../utils/useHouseholdData';
import { formatINR, formatDate } from '../../utils/format';
import { categoryMeta } from '../../constants';
import { deleteExpense } from '../../services/expenses';

export default function ExpenseDetailScreen({ navigation, route }) {
  const { colors, spacing } = useTheme();
  const { members, user } = useSession();
  const { data: expenses, loading } = useExpenses();
  const expense = expenses.find((e) => e.id === route.params?.id);

  const memberById = useMemo(() => {
    const m = {};
    members.forEach((mem) => (m[mem.id] = mem));
    return m;
  }, [members]);
  const nameOf = (id) => (id === user?.uid ? 'You' : memberById[id]?.name || 'Someone');

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Expense',
      headerRight: () =>
        expense ? (
          <TouchableOpacity onPress={() => navigation.navigate('AddExpense', { expense })}>
            <AppText variant="body" color={colors.accent} style={{ fontWeight: '700' }}>
              Edit
            </AppText>
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, expense, colors.accent]);

  if (loading) return <Screen><Loading /></Screen>;
  if (!expense) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <AppText variant="body">Expense not found.</AppText>
        </View>
      </Screen>
    );
  }

  const meta = categoryMeta(expense.category);

  const onDelete = () => {
    Alert.alert('Delete expense?', 'This removes it and updates balances.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteExpense(expense.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <View style={{ alignItems: 'center', marginBottom: spacing.lg }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              backgroundColor: meta.color + '22',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: spacing.sm,
            }}
          >
            <Ionicons name={meta.icon} size={28} color={meta.color} />
          </View>
          <AppText variant="title">{formatINR(expense.amount)}</AppText>
          <AppText variant="body" style={{ marginTop: 2 }}>
            {expense.description || expense.category}
          </AppText>
          <AppText variant="tiny" style={{ marginTop: 2 }}>
            {expense.category} · {formatDate(expense.date)}
          </AppText>
        </View>

        <Card style={{ marginBottom: spacing.md }}>
          <AppText variant="small" style={{ marginBottom: spacing.sm }}>
            <AppText variant="small" style={{ fontWeight: '700' }}>{nameOf(expense.paidBy)}</AppText> paid the full{' '}
            {formatINR(expense.amount)}
          </AppText>
          <Divider />
          <AppText variant="tiny" style={{ marginVertical: spacing.sm }}>
            Split {expense.splitType === 'equal' ? 'equally' : `by ${expense.splitType}`}
          </AppText>
          {(expense.splitDetails || []).map((s) => (
            <View
              key={s.userId}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.xs }}
            >
              <Avatar name={memberById[s.userId]?.name} size={28} userId={s.userId} />
              <AppText variant="body" style={{ flex: 1, marginLeft: spacing.sm }}>
                {nameOf(s.userId)}
              </AppText>
              <AppText variant="body" style={{ fontWeight: '600' }}>
                {formatINR(s.amount, { decimals: true })}
              </AppText>
            </View>
          ))}
        </Card>

        {expense.note ? (
          <Card style={{ marginBottom: spacing.md }}>
            <AppText variant="tiny" style={{ marginBottom: 4 }}>Note</AppText>
            <AppText variant="body">{expense.note}</AppText>
          </Card>
        ) : null}

        <Button title="Delete expense" variant="danger" onPress={onDelete} />
      </ScrollView>
    </Screen>
  );
}
