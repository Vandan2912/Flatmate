// Balances screen: shows the simplified settle-up plan (minimum transactions),
// each member's net position, and lets the user record a settlement.
import React, { useMemo, useState } from 'react';
import { View, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import {
  Screen,
  AppText,
  Card,
  Avatar,
  Button,
  Divider,
  EmptyState,
  withAlpha,
} from '../../components/ui';
import { useSession } from '../../store/session';
import { useBalances } from '../../utils/useHouseholdData';
import { formatINR } from '../../utils/format';
import { recordSettlement } from '../../services/expenses';

function DirectionalArrow({ color }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flex: 1, height: 1, marginHorizontal: spacing.sm, position: 'relative' }}>
      <View
        style={{
          borderTopWidth: 1.5,
          borderStyle: 'dashed',
          borderColor: color,
          width: '100%',
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: -1,
          top: -4,
          width: 0,
          height: 0,
          borderTopWidth: 4,
          borderBottomWidth: 4,
          borderLeftWidth: 6,
          borderTopColor: 'transparent',
          borderBottomColor: 'transparent',
          borderLeftColor: color,
        }}
      />
    </View>
  );
}

export default function BalancesScreen({ navigation }) {
  const { colors, spacing } = useTheme();
  const { members, user } = useSession();
  const { net, simplified, summary, loading } = useBalances();
  const [settleTx, setSettleTx] = useState(null); // {from, to, amount}

  const memberById = useMemo(() => {
    const m = {};
    members.forEach((mem) => (m[mem.id] = mem));
    return m;
  }, [members]);
  const nameOf = (id) => (id === user?.uid ? 'You' : memberById[id]?.name || 'Someone');

  const allSettled = simplified.length === 0;
  const netColor =
    summary?.state === 'owes' ? colors.danger : summary?.state === 'owed' ? colors.success : colors.textMuted;
  const netSign = summary?.state === 'owed' ? '+' : summary?.state === 'owes' ? '−' : '';

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 40 }}>
        <AppText style={{ fontSize: 20, fontFamily: 'PlusJakartaSans_800ExtraBold', letterSpacing: -0.4 }}>
          Balances
        </AppText>
        <AppText variant="small" style={{ marginTop: 2, marginBottom: spacing.md }}>
          {members.length} member{members.length === 1 ? '' : 's'}
        </AppText>

        {/* Net position */}
        <View
          style={{
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 16,
            padding: 16,
            marginBottom: spacing.lg,
          }}
        >
          <AppText variant="small">Your net position</AppText>
          <AppText mono style={{ fontSize: 28, color: netColor, letterSpacing: -0.5, marginTop: 2 }}>
            {loading ? '…' : summary?.state === 'settled' ? '✓ Settled' : `${netSign}${formatINR(summary.amount)}`}
          </AppText>
          <AppText variant="tiny" style={{ marginTop: 2 }}>Simplified to fewest transfers</AppText>
        </View>

        {/* Settle-up plan */}
        <AppText
          variant="tiny"
          style={{ marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 1 }}
        >
          Settle up
        </AppText>

        {allSettled ? (
          <Card>
            <EmptyState
              icon={<Ionicons name="checkmark-done-circle" size={44} color={colors.success} />}
              title="Everyone's settled up"
              subtitle="No payments needed right now."
            />
          </Card>
        ) : (
          simplified.map((tx, i) => {
            const youReceive = tx.to === user?.uid;
            const youPay = tx.from === user?.uid;
            const arrowColor = youReceive ? colors.success : youPay ? colors.danger : colors.textFaint;
            const involvesMe = youReceive || youPay;
            return (
              <Card key={i} style={{ marginBottom: spacing.md, borderColor: involvesMe ? withAlpha(colors.accent, 0.35) : colors.border }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Avatar name={memberById[tx.from]?.name} size={30} userId={tx.from} />
                  <AppText variant="small" style={{ marginLeft: spacing.sm }}>
                    {nameOf(tx.from)}
                  </AppText>
                  <DirectionalArrow color={arrowColor} />
                  <AppText variant="small" style={{ marginRight: spacing.sm }}>
                    {nameOf(tx.to)}
                  </AppText>
                  <Avatar name={memberById[tx.to]?.name} size={30} userId={tx.to} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.md }}>
                  <AppText variant="tiny" style={{ flex: 1 }}>
                    {nameOf(tx.from)} pays {nameOf(tx.to)}
                  </AppText>
                  <AppText mono style={{ fontSize: 18, color: arrowColor }}>
                    {formatINR(tx.amount)}
                  </AppText>
                </View>
                {involvesMe && (
                  <Button
                    title="Record this payment"
                    variant="soft"
                    onPress={() => setSettleTx(tx)}
                    style={{ marginTop: spacing.md }}
                  />
                )}
              </Card>
            );
          })
        )}

        {/* Net positions */}
        <AppText variant="subheading" style={{ marginTop: spacing.xl, marginBottom: spacing.md }}>
          Everyone's balance
        </AppText>
        <Card>
          {members.map((m, i) => {
            const bal = net[m.id] || 0;
            const state = Math.abs(bal) < 0.01 ? 'settled' : bal > 0 ? 'owed' : 'owes';
            return (
              <View key={m.id}>
                {i > 0 && <Divider />}
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm }}>
                  <Avatar name={m.name} size={34} userId={m.id} />
                  <AppText variant="body" style={{ flex: 1, marginLeft: spacing.md }}>
                    {nameOf(m.id)}
                  </AppText>
                  <View style={{ alignItems: 'flex-end' }}>
                    <AppText
                      mono={state !== 'settled'}
                      variant="body"
                      color={state === 'owes' ? colors.danger : state === 'owed' ? colors.success : colors.textMuted}
                    >
                      {state === 'settled' ? 'Settled' : formatINR(Math.abs(bal))}
                    </AppText>
                    <AppText variant="tiny">
                      {state === 'settled' ? '' : state === 'owed' ? 'gets back' : 'owes'}
                    </AppText>
                  </View>
                </View>
              </View>
            );
          })}
        </Card>
      </ScrollView>

      <SettleModal
        tx={settleTx}
        nameOf={nameOf}
        onClose={() => setSettleTx(null)}
      />
    </Screen>
  );
}

function SettleModal({ tx, nameOf, onClose }) {
  const { colors, spacing, radius } = useTheme();
  const { household } = useSession();
  const [saving, setSaving] = useState(false);

  const confirm = async () => {
    setSaving(true);
    try {
      await recordSettlement(household.id, {
        fromUserId: tx.from,
        toUserId: tx.to,
        amount: tx.amount,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={!!tx} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#0008' }}>
        <View
          style={{
            backgroundColor: colors.card,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            padding: spacing.xl,
            paddingBottom: spacing.xxl,
          }}
        >
          <AppText variant="heading">Record settlement</AppText>
          {tx && (
            <AppText variant="body" style={{ marginTop: spacing.md }}>
              {nameOf(tx.from)} paid {nameOf(tx.to)}{' '}
              <AppText mono variant="body" color={colors.accent}>
                {formatINR(tx.amount)}
              </AppText>
              .
            </AppText>
          )}
          <AppText variant="tiny" style={{ marginTop: spacing.sm }}>
            This records the payment and updates everyone's balances.
          </AppText>
          <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl }}>
            <Button title="Cancel" variant="ghost" onPress={onClose} style={{ flex: 1 }} />
            <Button title="Confirm" onPress={confirm} loading={saving} style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
