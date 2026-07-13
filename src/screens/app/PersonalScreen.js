// Personal tab — private to each user. Weight log with a line chart, a rotating
// high-protein veg tip card, and the entry history. Data is queried only by the
// owner (see services/personal.js) and locked down by Phase 9 security rules.
import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, EmptyState, Loading, withAlpha } from '../../components/ui';
import { useSession } from '../../store/session';
import { subscribePersonalLogs } from '../../services/personal';
import LineChart from '../../components/LineChart';
import { PROTEIN_TIPS } from '../../constants';
import { formatDate } from '../../utils/format';

export default function PersonalScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useSession();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * PROTEIN_TIPS.length));

  useEffect(() => {
    if (!user?.uid) return;
    const unsub = subscribePersonalLogs(
      user.uid,
      (data) => {
        setLogs(data);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, [user?.uid]);

  const sorted = useMemo(() => [...logs].sort((a, b) => new Date(b.date) - new Date(a.date)), [logs]);
  const chartData = useMemo(() => logs.map((l) => ({ x: new Date(l.date).getTime(), y: Number(l.weight) })), [logs]);

  const latest = sorted[0];

  const tip = PROTEIN_TIPS[tipIndex];
  const rotateTip = () => setTipIndex((i) => (i + 1) % PROTEIN_TIPS.length);

  if (loading)
    return (
      <Screen>
        <SafeAreaView style={{ flex: 1 }}>
          <Loading label="Loading…" />
        </SafeAreaView>
      </Screen>
    );

  return (
    <Screen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 100 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <AppText style={{ fontSize: 20, fontFamily: 'PlusJakartaSans_800ExtraBold', letterSpacing: -0.4 }}>
              Personal
            </AppText>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: withAlpha(colors.personal, 0.16),
                paddingVertical: 3,
                paddingHorizontal: 8,
                borderRadius: 999,
                gap: 4,
              }}
            >
              <Ionicons name="lock-closed" size={11} color={colors.personal} />
              <AppText style={{ fontSize: 10, fontFamily: 'PlusJakartaSans_700Bold', color: colors.personal }}>
                Private
              </AppText>
            </View>
          </View>
          <AppText variant="small" style={{ marginTop: 2 }}>
            Only you can see this — not your flatmates.
          </AppText>

          {/* Chart card */}
          <View
            style={{
              marginTop: 14,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 16,
              paddingHorizontal: 12,
              paddingTop: 16,
              paddingBottom: 12,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, marginBottom: 10 }}>
              <AppText variant="small">Weight</AppText>
              <AppText mono style={{ fontSize: 16, color: colors.personal }}>
                {latest ? latest.weight : '—'}
                <AppText style={{ fontSize: 10, color: colors.textMuted }}> kg</AppText>
              </AppText>
            </View>
            <LineChart data={chartData} color={colors.personal} />
          </View>

          {/* Protein tip card */}
          <TouchableOpacity
            onPress={rotateTip}
            activeOpacity={0.85}
            style={{
              marginTop: 16,
              backgroundColor: withAlpha(colors.personal, 0.1),
              borderWidth: 1,
              borderColor: withAlpha(colors.personal, 0.3),
              borderRadius: 14,
              padding: 14,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <AppText
                variant="tiny"
                color={colors.personal}
                style={{ flex: 1, textTransform: 'uppercase', letterSpacing: 1 }}
              >
                Protein tip
              </AppText>
              <Ionicons name="refresh" size={14} color={colors.personal} />
            </View>
            <AppText variant="small" style={{ lineHeight: 19 }}>
              At {latest ? latest.weight : '—'} kg aim for ~
              <AppText style={{ fontFamily: 'PlusJakartaSans_700Bold' }}>{tip.food}</AppText>. {tip.tip}
            </AppText>
          </TouchableOpacity>

          {/* History */}
          <View style={{ marginTop: 16, gap: 8 }}>
            {sorted.length === 0 ? (
              <EmptyState
                icon={<Ionicons name="fitness-outline" size={40} color={colors.textFaint} />}
                title="No entries yet"
                subtitle="Log your weight to start tracking your trend."
              />
            ) : (
              sorted.map((l) => (
                <TouchableOpacity
                  key={l.id}
                  activeOpacity={0.8}
                  onPress={() => navigation.navigate('AddWeight', { log: l })}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    backgroundColor: colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    paddingVertical: 11,
                    paddingHorizontal: 14,
                  }}
                >
                  <AppText variant="small">
                    {formatDate(l.date)}
                    {l.note ? ` · ${l.note}` : ''}
                  </AppText>
                  <AppText mono variant="small">{l.weight} kg</AppText>
                </TouchableOpacity>
              ))
            )}
          </View>
        </ScrollView>

        {/* Log CTA */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('AddWeight')}
          style={{
            position: 'absolute',
            left: 18,
            right: 18,
            bottom: 16,
            backgroundColor: colors.personal,
            paddingVertical: 14,
            borderRadius: 14,
            alignItems: 'center',
          }}
        >
          <AppText style={{ fontSize: 15, fontFamily: 'PlusJakartaSans_700Bold', color: '#0E1016' }}>
            Log weight
          </AppText>
        </TouchableOpacity>
      </SafeAreaView>
    </Screen>
  );
}
