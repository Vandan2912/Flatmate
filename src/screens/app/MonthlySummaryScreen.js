// Monthly summary: total household spend by category and each person's
// contribution for a chosen month, shareable as text.
import React, { useMemo, useState } from 'react';
import { View, ScrollView, TouchableOpacity, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, Card, Avatar, Button, ProgressBar, EmptyState } from '../../components/ui';
import { useSession } from '../../store/session';
import { useExpenses } from '../../utils/useHouseholdData';
import { formatINR } from '../../utils/format';
import { categoryMeta, EXPENSE_CATEGORIES } from '../../constants';

function monthKey(d) {
  const dt = new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}
function monthLabel(key) {
  const [y, m] = key.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

export default function MonthlySummaryScreen() {
  const { colors, spacing } = useTheme();
  const { members, household, user } = useSession();
  const { data: expenses } = useExpenses();
  const posted = expenses.filter((e) => !e.isDraft);

  const months = useMemo(() => {
    const set = new Set(posted.map((e) => monthKey(e.date)));
    set.add(monthKey(new Date()));
    return Array.from(set).sort().reverse();
  }, [posted]);

  const [selected, setSelected] = useState(months[0] || monthKey(new Date()));

  const monthExpenses = posted.filter((e) => monthKey(e.date) === selected);
  const total = monthExpenses.reduce((a, e) => a + Number(e.amount), 0);

  const byCategory = useMemo(() => {
    const map = {};
    for (const e of monthExpenses) {
      map[e.category] = (map[e.category] || 0) + Number(e.amount);
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [monthExpenses]);

  // Contribution = how much each member actually paid.
  const byPayer = useMemo(() => {
    const map = {};
    (household?.memberIds || []).forEach((id) => (map[id] = 0));
    for (const e of monthExpenses) map[e.paidBy] = (map[e.paidBy] || 0) + Number(e.amount);
    return map;
  }, [monthExpenses, household?.memberIds]);

  const nameOf = (id) => (id === user?.uid ? 'You' : members.find((m) => m.id === id)?.name || 'Someone');

  const share = async () => {
    let text = `📊 ${household?.name || 'Flat'} — ${monthLabel(selected)}\n`;
    text += `Total spend: ${formatINR(total)}\n\nBy category:\n`;
    byCategory.forEach(([cat, amt]) => (text += `• ${cat}: ${formatINR(amt)}\n`));
    text += `\nWho paid:\n`;
    Object.entries(byPayer).forEach(([id, amt]) => (text += `• ${nameOf(id)}: ${formatINR(amt)}\n`));
    text += `\nvia FlatSync`;
    try {
      await Share.share({ message: text });
    } catch {}
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {/* Month selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          {months.map((mk) => (
            <TouchableOpacity
              key={mk}
              onPress={() => setSelected(mk)}
              style={{
                paddingVertical: spacing.sm,
                paddingHorizontal: spacing.lg,
                borderRadius: 999,
                backgroundColor: selected === mk ? colors.accent : colors.card,
                borderWidth: 1,
                borderColor: selected === mk ? colors.accent : colors.border,
                marginRight: spacing.sm,
              }}
            >
              <AppText variant="small" color={selected === mk ? '#fff' : colors.text} style={{ fontWeight: '600' }}>
                {monthLabel(mk)}
              </AppText>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Total */}
        <Card style={{ marginBottom: spacing.lg, alignItems: 'center' }}>
          <AppText variant="small">Total household spend</AppText>
          <AppText variant="display">{formatINR(total)}</AppText>
          <AppText variant="tiny">{monthExpenses.length} expenses in {monthLabel(selected)}</AppText>
        </Card>

        {monthExpenses.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Ionicons name="pie-chart-outline" size={40} color={colors.textFaint} />}
              title="No spending this month"
              subtitle="Add expenses to see the breakdown."
            />
          </Card>
        ) : (
          <>
            {/* By category */}
            <AppText variant="subheading" style={{ marginBottom: spacing.md }}>By category</AppText>
            <Card style={{ marginBottom: spacing.lg }}>
              {byCategory.map(([cat, amt], i) => {
                const meta = categoryMeta(cat);
                return (
                  <View key={cat} style={{ marginBottom: i === byCategory.length - 1 ? 0 : spacing.md }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                      <Ionicons name={meta.icon} size={16} color={meta.color} />
                      <AppText variant="small" style={{ flex: 1, marginLeft: spacing.sm }}>{cat}</AppText>
                      <AppText variant="small" style={{ fontWeight: '700' }}>{formatINR(amt)}</AppText>
                      <AppText variant="tiny" style={{ width: 44, textAlign: 'right' }}>
                        {Math.round((amt / total) * 100)}%
                      </AppText>
                    </View>
                    <ProgressBar value={amt} total={total} color={meta.color} />
                  </View>
                );
              })}
            </Card>

            {/* By payer */}
            <AppText variant="subheading" style={{ marginBottom: spacing.md }}>Who paid</AppText>
            <Card style={{ marginBottom: spacing.lg }}>
              {Object.entries(byPayer).map(([id, amt]) => (
                <View key={id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm }}>
                  <Avatar name={members.find((m) => m.id === id)?.name} size={30} userId={id} />
                  <AppText variant="body" style={{ flex: 1, marginLeft: spacing.sm }}>{nameOf(id)}</AppText>
                  <AppText variant="body" style={{ fontWeight: '700' }}>{formatINR(amt)}</AppText>
                </View>
              ))}
            </Card>

            <Button
              title="Share summary"
              variant="soft"
              icon={<Ionicons name="share-outline" size={18} color={colors.accent} style={{ marginRight: 6 }} />}
              onPress={share}
            />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
