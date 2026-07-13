// Settings / Profile: edit profile, notification toggles, theme, household info
// + invite code re-share, and leave household. Currency is fixed to INR.
import React, { useState, useEffect } from 'react';
import { View, ScrollView, Switch, TouchableOpacity, Alert, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, Card, Avatar, Input, Button, Divider } from '../../components/ui';
import { useSession } from '../../store/session';
import { useNotifPrefs } from '../../store/notificationPrefs';
import { signOut, leaveHousehold } from '../../services/auth';
import { updateProfile } from '../../services/profile';
import { requestPermissions, getPermissionStatus } from '../../services/notifications';

export default function SettingsScreen({ navigation }) {
  const { colors, spacing, preference, setThemePreference } = useTheme();
  const { user, profile, household, members } = useSession();
  const prefs = useNotifPrefs();
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [permStatus, setPermStatus] = useState('undetermined');

  useEffect(() => {
    getPermissionStatus().then(setPermStatus);
  }, []);

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      await updateProfile(user.uid, { name, phone });
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleMaster = async (val) => {
    if (val) {
      const granted = await requestPermissions();
      setPermStatus(granted ? 'granted' : 'denied');
      if (!granted) {
        Alert.alert(
          'Notifications blocked',
          'Enable notifications for FlatSync in your device settings to get reminders.'
        );
        return;
      }
    }
    prefs.update({ enabled: val });
  };

  const shareInvite = async () => {
    try {
      await Share.share({
        message: `Join our flat "${household?.name}" on FlatSync! Use invite code: ${household?.inviteCode}`,
      });
    } catch {}
  };

  const confirmLeave = () => {
    Alert.alert(
      'Leave household?',
      'You will lose access to this flat’s shared data. Your personal logs stay private to you.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            await leaveHousehold(user.uid, household.id);
          },
        },
      ]
    );
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {/* Profile */}
        <Card style={{ marginBottom: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
            <Avatar name={name} size={52} userId={user?.uid} />
            <View style={{ marginLeft: spacing.md, flex: 1 }}>
              <AppText variant="subheading">{profile?.name}</AppText>
              <AppText variant="tiny">{user?.email}</AppText>
            </View>
          </View>
          <Input label="Name" value={name} onChangeText={setName} />
          <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <Button title="Save profile" variant="soft" onPress={saveProfile} loading={savingProfile} />
        </Card>

        {/* Notifications */}
        <AppText variant="subheading" style={{ marginBottom: spacing.sm }}>Notifications</AppText>
        <Card style={{ marginBottom: spacing.lg }}>
          <Row
            label="Enable reminders"
            sub={permStatus === 'denied' ? 'Blocked in device settings' : 'Rent, bills, settlements & restock'}
            value={prefs.enabled && permStatus === 'granted'}
            onValueChange={toggleMaster}
          />
          {prefs.enabled && permStatus === 'granted' && (
            <>
              <Divider />
              <Row label="Rent due reminder" value={prefs.rentDue} onValueChange={(v) => prefs.update({ rentDue: v })} />
              <Row label="Bill entry reminder" value={prefs.billEntry} onValueChange={(v) => prefs.update({ billEntry: v })} />
              <Row label="Pending settlement" value={prefs.settlement} onValueChange={(v) => prefs.update({ settlement: v })} />
              <Row label="Grocery restock" value={prefs.restock} onValueChange={(v) => prefs.update({ restock: v })} />
            </>
          )}
        </Card>

        {/* Appearance */}
        <AppText variant="subheading" style={{ marginBottom: spacing.sm }}>Appearance</AppText>
        <Card style={{ marginBottom: spacing.lg }}>
          {['system', 'light', 'dark'].map((opt, i) => (
            <View key={opt}>
              {i > 0 && <Divider />}
              <TouchableOpacity
                onPress={() => setThemePreference(opt)}
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm }}
              >
                <Ionicons
                  name={opt === 'system' ? 'phone-portrait' : opt === 'light' ? 'sunny' : 'moon'}
                  size={20}
                  color={colors.textMuted}
                />
                <AppText variant="body" style={{ flex: 1, marginLeft: spacing.md, textTransform: 'capitalize' }}>
                  {opt === 'system' ? 'System default' : opt}
                </AppText>
                {preference === opt && <Ionicons name="checkmark" size={20} color={colors.accent} />}
              </TouchableOpacity>
            </View>
          ))}
        </Card>

        {/* Household */}
        <AppText variant="subheading" style={{ marginBottom: spacing.sm }}>Household</AppText>
        <Card style={{ marginBottom: spacing.lg }}>
          <AppText variant="body" style={{ fontWeight: '700' }}>{household?.name}</AppText>
          <AppText variant="tiny" style={{ marginBottom: spacing.md }}>{members.length} members · currency ₹ (INR)</AppText>

          {/* Invite code */}
          <TouchableOpacity
            onPress={shareInvite}
            activeOpacity={0.85}
            style={{
              alignItems: 'center',
              backgroundColor: colors.inputBg,
              borderRadius: 18,
              borderWidth: 1,
              borderStyle: 'dashed',
              borderColor: colors.accent,
              padding: spacing.lg,
              marginBottom: spacing.md,
            }}
          >
            <AppText variant="tiny" color={colors.textMuted} style={{ textTransform: 'uppercase', letterSpacing: 2, marginBottom: spacing.sm }}>
              Invite code
            </AppText>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: spacing.sm }}>
              {(household?.inviteCode || '').split('').map((ch, i) => (
                <View
                  key={i}
                  style={{
                    width: 34,
                    height: 44,
                    backgroundColor: colors.bg,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 9,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <AppText mono style={{ fontSize: 22, color: colors.accent }}>{ch}</AppText>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="share-social" size={16} color={colors.accent} />
              <AppText variant="small" color={colors.accent}>Share invite</AppText>
            </View>
          </TouchableOpacity>

          {/* Members */}
          {members.map((m, i) => (
            <View key={m.id}>
              {i > 0 && <Divider />}
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm }}>
                <Avatar name={m.name} size={30} userId={m.id} />
                <AppText variant="body" style={{ flex: 1, marginLeft: spacing.md }}>
                  {m.id === user?.uid ? `${m.name} (You)` : m.name}
                </AppText>
                {m.id === household?.ownerId && <AppText variant="tiny" color={colors.accent}>Owner</AppText>}
              </View>
            </View>
          ))}
        </Card>

        <Button title="Leave household" variant="ghost" onPress={confirmLeave} style={{ marginBottom: spacing.sm }} />
        <Button title="Log out" variant="danger" onPress={() => signOut()} />

        <AppText variant="tiny" style={{ textAlign: 'center', marginTop: spacing.xl }}>
          FlatSync · one place for your flat
        </AppText>
      </ScrollView>
    </Screen>
  );
}

function Row({ label, sub, value, onValueChange }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm }}>
      <View style={{ flex: 1 }}>
        <AppText variant="body">{label}</AppText>
        {sub ? <AppText variant="tiny">{sub}</AppText> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: colors.accent }}
        thumbColor="#fff"
      />
    </View>
  );
}
