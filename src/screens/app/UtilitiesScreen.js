// Utilities tracker: electricity units vs the 200 free-unit Gruha Jyothi
// threshold (circular dial gauge), current electricity & water bills, and
// history with month-over-month comparison.
import React, { useMemo } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, Divider, EmptyState, withAlpha } from '../../components/ui';
import { useUtilities } from '../../utils/useHouseholdData';
import { formatINR, formatShortDate } from '../../utils/format';
import { FREE_UNITS_THRESHOLD } from '../../constants';
import { unitsStatus, currentReading } from '../../services/utilities';

const GAUGE_SIZE = 180;
const GAUGE_STROKE = 14;
const GAUGE_RADIUS = (GAUGE_SIZE - GAUGE_STROKE) / 2;
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;

function UnitsGauge({ units, total, color, trackColor, badgeText, badgeColor }) {
  const pct = total > 0 ? Math.min(1, units / total) : 0;
  const offset = GAUGE_CIRCUMFERENCE * (1 - pct);
  return (
    <View style={{ width: GAUGE_SIZE, height: GAUGE_SIZE, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={GAUGE_SIZE} height={GAUGE_SIZE} viewBox={`0 0 ${GAUGE_SIZE} ${GAUGE_SIZE}`}>
        <Circle cx={GAUGE_SIZE / 2} cy={GAUGE_SIZE / 2} r={GAUGE_RADIUS} stroke={trackColor} strokeWidth={GAUGE_STROKE} fill="none" />
        <Circle
          cx={GAUGE_SIZE / 2}
          cy={GAUGE_SIZE / 2}
          r={GAUGE_RADIUS}
          stroke={color}
          strokeWidth={GAUGE_STROKE}
          strokeLinecap="round"
          strokeDasharray={GAUGE_CIRCUMFERENCE}
          strokeDashoffset={offset}
          fill="none"
          rotation="-90"
          origin={`${GAUGE_SIZE / 2}, ${GAUGE_SIZE / 2}`}
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <AppText mono style={{ fontSize: 38, color, letterSpacing: -1, lineHeight: 38 }}>
          {units}
        </AppText>
        <AppText style={{ fontSize: 12, color: '#9CA2B0', marginTop: 2 }}>of {total} free units</AppText>
        {badgeText ? (
          <View style={{ marginTop: 6, backgroundColor: withAlpha(badgeColor, 0.16), paddingVertical: 3, paddingHorizontal: 8, borderRadius: 999 }}>
            <AppText style={{ fontSize: 10, fontFamily: 'PlusJakartaSans_700Bold', color: badgeColor }}>{badgeText}</AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export default function UtilitiesScreen({ navigation }) {
  const { colors } = useTheme();
  const { data: readings, loading } = useUtilities();

  const currentElec = currentReading(readings, 'electricity');
  const currentWater = currentReading(readings, 'water');
  const units = currentElec?.units || 0;
  const status = unitsStatus(units);
  const unitsLeft = FREE_UNITS_THRESHOLD - units;

  const history = useMemo(
    () => [...readings].sort((a, b) => new Date(b.cycleEnd) - new Date(a.cycleEnd)),
    [readings]
  );

  const deltaFor = (reading, idx) => {
    const prev = history.slice(idx + 1).find((r) => r.type === reading.type);
    if (!prev) return null;
    return { amount: reading.amount - prev.amount, units: reading.units - prev.units };
  };

  const gaugeColor =
    status.level === 'over' ? colors.danger : status.level === 'near' ? colors.warning : colors.utilities;

  const elecHistory = useMemo(
    () => history.filter((r) => r.type === 'electricity').slice(0, 5).reverse(),
    [history]
  );
  const maxUnits = Math.max(1, ...elecHistory.map((r) => r.units || 0));

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 100 }}>
        <AppText style={{ fontSize: 20, fontFamily: 'PlusJakartaSans_800ExtraBold', letterSpacing: -0.4 }}>
          Electricity
        </AppText>
        <AppText variant="small" style={{ marginTop: 2 }}>
          {currentElec ? `${formatShortDate(currentElec.cycleStart)} reading` : 'No reading yet'} · Gruha Jyothi
        </AppText>

        {/* Gauge */}
        <View style={{ alignItems: 'center', paddingVertical: 18 }}>
          <UnitsGauge
            units={units}
            total={FREE_UNITS_THRESHOLD}
            color={gaugeColor}
            trackColor={colors.elevated || colors.border}
            badgeText={
              status.level === 'over'
                ? `${units - FREE_UNITS_THRESHOLD} over limit`
                : status.level === 'near' || status.level === 'ok'
                ? `${unitsLeft} units left`
                : null
            }
            badgeColor={status.level === 'over' ? colors.danger : colors.warning}
          />
        </View>

        {/* Bill tiles */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <BillStat
            label="Est. bill"
            value={currentElec?.amount ? formatINR(currentElec.amount) : '₹0'}
            valueColor={colors.utilities}
            hint={status.level === 'over' ? 'over free limit' : 'under free limit'}
          />
          <BillStat
            label="vs. last cycle"
            value={
              elecHistory.length > 1
                ? `${elecHistory[elecHistory.length - 1].units - elecHistory[elecHistory.length - 2].units > 0 ? '+' : ''}${
                    elecHistory[elecHistory.length - 1].units - elecHistory[elecHistory.length - 2].units
                  }`
                : '—'
            }
            hint={
              elecHistory.length > 1 && elecHistory[elecHistory.length - 1].units > elecHistory[elecHistory.length - 2].units
                ? 'trending up'
                : elecHistory.length > 1
                ? 'trending down'
                : 'no history yet'
            }
            hintColor={
              elecHistory.length > 1 && elecHistory[elecHistory.length - 1].units > elecHistory[elecHistory.length - 2].units
                ? colors.danger
                : colors.success
            }
          />
        </View>

        {/* History bars */}
        {elecHistory.length > 0 && (
          <View style={{ marginTop: 16 }}>
            <AppText variant="tiny" style={{ marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
              Last {elecHistory.length} reading{elecHistory.length === 1 ? '' : 's'}
            </AppText>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12, height: 70 }}>
              {elecHistory.map((r, i) => {
                const isLast = i === elecHistory.length - 1;
                const h = Math.max(8, ((r.units || 0) / maxUnits) * 60);
                return (
                  <View key={r.id} style={{ flex: 1, alignItems: 'center' }}>
                    <View
                      style={{
                        width: '100%',
                        height: h,
                        backgroundColor: isLast ? colors.utilities : colors.elevated || colors.border,
                        borderTopLeftRadius: 6,
                        borderTopRightRadius: 6,
                      }}
                    />
                    <AppText
                      style={{
                        fontSize: 9,
                        marginTop: 4,
                        color: isLast ? colors.utilities : colors.textFaint,
                        fontFamily: isLast ? 'PlusJakartaSans_700Bold' : undefined,
                      }}
                    >
                      {formatShortDate(r.cycleEnd).split(' ')[0]}
                    </AppText>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Water bill */}
        <View style={{ marginTop: 16 }}>
          <BillTile
            icon="water"
            color={colors.expenses}
            label="Water bill"
            amount={currentWater?.amount}
            onLog={() => navigation.navigate('LogUtility', { type: 'water' })}
          />
        </View>

        {/* History list */}
        <AppText variant="subheading" style={{ marginTop: 24, marginBottom: 10 }}>History</AppText>
        {history.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="reader-outline" size={40} color={colors.textFaint} />}
            title="No bills logged yet"
            subtitle="Log an electricity or water bill to see history and comparisons."
          />
        ) : (
          <View style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 4 }}>
            {history.map((r, idx) => {
              const delta = deltaFor(r, idx);
              const isElec = r.type === 'electricity';
              return (
                <View key={r.id}>
                  {idx > 0 && <Divider />}
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('LogUtility', { type: r.type, reading: r })}
                    style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 10 }}
                  >
                    <Ionicons name={isElec ? 'flash' : 'water'} size={20} color={isElec ? colors.utilities : colors.expenses} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <AppText variant="small" style={{ fontFamily: 'PlusJakartaSans_600SemiBold', textTransform: 'capitalize' }}>
                        {r.type}
                        {isElec && r.units ? ` · ${r.units} units` : ''}
                      </AppText>
                      <AppText variant="tiny">
                        {formatShortDate(r.cycleStart)} – {formatShortDate(r.cycleEnd)}
                      </AppText>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <AppText mono variant="small">{formatINR(r.amount)}</AppText>
                      {delta && Math.abs(delta.amount) > 0 && (
                        <AppText variant="tiny" color={delta.amount > 0 ? colors.danger : colors.success}>
                          {delta.amount > 0 ? '▲' : '▼'} {formatINR(Math.abs(delta.amount))}
                        </AppText>
                      )}
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Log CTA */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('LogUtility', { type: 'electricity' })}
        style={{
          position: 'absolute',
          left: 18,
          right: 18,
          bottom: 16,
          backgroundColor: colors.utilities,
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: 'center',
        }}
      >
        <AppText style={{ fontSize: 15, fontFamily: 'PlusJakartaSans_700Bold', color: '#0E1016' }}>
          Log this month's reading
        </AppText>
      </TouchableOpacity>
    </Screen>
  );
}

function BillStat({ label, value, valueColor, hint, hintColor }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12 }}>
      <AppText style={{ fontSize: 10, color: colors.textMuted }}>{label}</AppText>
      <AppText mono style={{ fontSize: 17, color: valueColor || colors.text, marginTop: 2 }}>{value}</AppText>
      <AppText style={{ fontSize: 10, color: hintColor || colors.textFaint, marginTop: 2 }}>{hint}</AppText>
    </View>
  );
}

function BillTile({ icon, color, label, amount, onLog }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onLog}
      activeOpacity={0.85}
      style={{ backgroundColor: colors.card, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: colors.border }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Ionicons name={icon} size={20} color={color} />
        <View style={{ flex: 1 }}>
          <AppText variant="small">{label}</AppText>
          <AppText mono variant="subheading" style={{ marginTop: 2 }}>
            {amount ? formatINR(amount) : '—'}
          </AppText>
        </View>
        <AppText variant="tiny" color={color}>{amount ? 'Update ›' : 'Log now ›'}</AppText>
      </View>
    </TouchableOpacity>
  );
}
