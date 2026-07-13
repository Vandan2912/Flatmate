// Home dashboard — first screen after login. Shows the user's flat balance,
// upcoming rent/electricity dates, move-in checklist progress, shortcut cards,
// and a quick-add expense FAB.
import React from 'react';
import { View, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, ProgressBar, Avatar, withAlpha } from '../../components/ui';
import { useSession } from '../../store/session';
import { useBalances, useChecklistProgress } from '../../utils/useHouseholdData';
import { formatINR, formatShortDate } from '../../utils/format';
import { nextForCategory } from '../../services/recurring';

export default function HomeScreen({ navigation }) {
  const { colors, spacing } = useTheme();
  const { profile, household, members, user } = useSession();
  const balances = useBalances();
  const checklist = useChecklistProgress();

  const summary = balances.summary;
  const memberById = {};
  members.forEach((m) => (memberById[m.id] = m));
  const nameOf = (id) => (id === user?.uid ? 'You' : memberById[id]?.name || 'Someone');
  // One representative transaction each way, for the two mini-stat tiles.
  const owedByOther = balances.simplified.find((t) => t.to === user?.uid);
  const owedToOther = balances.simplified.find((t) => t.from === user?.uid);
  const recurring = household?.recurring || [];
  const nextRent = nextForCategory(recurring, 'Rent');
  const nextElec = nextForCategory(recurring, 'Electricity');

  const shortcuts = [
    { label: 'Expenses', icon: 'cash-outline', tab: 'Expenses', color: colors.expenses },
    { label: 'Checklist', icon: 'checkbox-outline', tab: 'Checklist', color: colors.checklist },
    { label: 'Utilities', icon: 'flash-outline', tab: 'Expenses', screen: 'Utilities', color: colors.utilities },
    { label: 'Grocery', icon: 'cart-outline', tab: 'Grocery', color: colors.grocery },
  ];

  return (
    <Screen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={false} onRefresh={() => {}} tintColor={colors.accent} />}
        >
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <AppText variant="small" style={{ fontSize: 12 }}>Good evening</AppText>
              <AppText style={{ fontSize: 20, fontFamily: 'PlusJakartaSans_800ExtraBold', letterSpacing: -0.4 }}>
                {profile?.name || 'Roommate'}
              </AppText>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
              <Avatar name={profile?.name} size={38} userId={profile?.id} />
            </TouchableOpacity>
          </View>

          {/* Balance hero card */}
          <View style={{ marginTop: 14 }}>
            <BalanceCard
              summary={summary}
              loading={balances.loading}
              owedByOther={owedByOther ? { name: nameOf(owedByOther.from), amount: owedByOther.amount } : null}
              owedToOther={owedToOther ? { name: nameOf(owedToOther.to), amount: owedToOther.amount } : null}
            />
          </View>

          {/* Upcoming */}
          <View style={{ marginTop: 16, flexDirection: 'row', gap: 10 }}>
            <UpcomingCard
              label="Rent due"
              value={nextRent ? formatShortDate(nextRent.date) : 'Not set'}
              hint={nextRent ? formatINR(nextRent.amount) : 'Add in Expenses'}
              hintColor={colors.danger}
            />
            <PowerCard units={nextElec?.units ?? 148} total={200} />
          </View>

          {/* Shortcuts */}
          <View style={{ marginTop: 16 }}>
            <AppText
              variant="tiny"
              style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}
            >
              Jump in
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {shortcuts.map((s) => (
                <ShortcutCard
                  key={s.label}
                  icon={s.icon}
                  label={s.label}
                  color={s.color}
                  hint={s.label === 'Checklist' ? `${checklist.done}/${checklist.total} done` : undefined}
                  onPress={() => navigation.navigate(s.tab, s.screen ? { screen: s.screen } : undefined)}
                />
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Quick-add FAB */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Expenses', { screen: 'AddExpense' })}
          style={{
            position: 'absolute',
            right: 18,
            bottom: 24,
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: colors.accent,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: colors.accent,
            shadowOpacity: 0.8,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 10 },
            elevation: 6,
          }}
        >
          <Ionicons name="add" size={26} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
    </Screen>
  );
}

function BalanceCard({ summary, loading, owedByOther, owedToOther }) {
  const { isDark } = useTheme();
  const state = summary?.state || 'settled';
  const gradientColors = isDark ? ['#7C7BF7', '#5D5CE6'] : ['#6C5DE8', '#5148D8'];

  const label = state === 'owed' ? "You're owed overall" : state === 'owes' ? 'You owe overall' : 'All settled up';
  const sign = state === 'owed' ? '+' : state === 'owes' ? '−' : '';
  const amountText = loading ? '…' : state === 'settled' ? '✓' : `${sign}${formatINR(summary.amount)}`;

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 24, padding: 20, overflow: 'hidden', position: 'relative' }}
    >
      <View
        style={{
          position: 'absolute',
          right: -30,
          top: -30,
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: 'rgba(255,255,255,0.08)',
        }}
      />
      <AppText style={{ fontSize: 12, fontFamily: 'PlusJakartaSans_600SemiBold', color: 'rgba(255,255,255,0.85)' }}>
        {label}
      </AppText>
      <AppText
        mono
        style={{ fontSize: 34, color: '#fff', marginTop: 4, marginBottom: 12, letterSpacing: -1 }}
      >
        {amountText}
      </AppText>
      {owedByOther || owedToOther ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {owedByOther && <MiniStat label={`${owedByOther.name} owes`} value={formatINR(owedByOther.amount)} />}
          {owedToOther && <MiniStat label={`You owe ${owedToOther.name}`} value={formatINR(owedToOther.amount)} />}
        </View>
      ) : null}
    </LinearGradient>
  );
}

function MiniStat({ label, value }) {
  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 11, padding: 8, alignItems: 'center' }}>
      <AppText style={{ fontSize: 10, color: 'rgba(255,255,255,0.8)', fontFamily: 'PlusJakartaSans_500Medium' }}>
        {label}
      </AppText>
      <AppText mono style={{ fontSize: 13, color: '#fff' }}>
        {value}
      </AppText>
    </View>
  );
}

function UpcomingCard({ label, value, hint, hintColor }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12 }}>
      <AppText style={{ fontSize: 10, color: colors.textMuted, marginBottom: 4 }}>{label}</AppText>
      <AppText style={{ fontSize: 15, fontFamily: 'PlusJakartaSans_700Bold' }}>{value}</AppText>
      <AppText mono style={{ fontSize: 11, color: hintColor, marginTop: 2 }}>{hint}</AppText>
    </View>
  );
}

function PowerCard({ units, total }) {
  const { colors } = useTheme();
  const pct = Math.min(1, units / total);
  return (
    <View style={{ flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12 }}>
      <AppText style={{ fontSize: 10, color: colors.textMuted, marginBottom: 4 }}>Power</AppText>
      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        <AppText style={{ fontSize: 15, fontFamily: 'PlusJakartaSans_700Bold' }}>{units}</AppText>
        <AppText style={{ fontSize: 11, color: colors.textMuted }}>/{total}</AppText>
      </View>
      <View style={{ height: 5, backgroundColor: colors.border, borderRadius: 999, marginTop: 7, overflow: 'hidden' }}>
        <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: colors.utilities }} />
      </View>
    </View>
  );
}

function ShortcutCard({ icon, label, hint, color, onPress }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={{
        width: '47.5%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 14,
        padding: 12,
      }}
    >
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: 9,
          backgroundColor: withAlpha(color, 0.16),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <View>
        <AppText style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_600SemiBold' }}>{label}</AppText>
        {hint ? <AppText style={{ fontSize: 10, color: colors.textFaint }}>{hint}</AppText> : null}
      </View>
    </TouchableOpacity>
  );
}
