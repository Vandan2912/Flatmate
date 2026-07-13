// Shown when a logged-in user has no household yet: create one or join by code.
import React, { useState } from 'react';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, Input, Button, Card } from '../../components/ui';
import { createHousehold, joinHousehold, signOut } from '../../services/auth';
import { useSession } from '../../store/session';

export default function HouseholdSetupScreen() {
  const { colors, spacing } = useTheme();
  const { user, profile } = useSession();
  const [tab, setTab] = useState('create'); // 'create' | 'join'
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    setLoading(true);
    try {
      if (tab === 'create') {
        if (!name.trim()) throw new Error('Please name your household.');
        await createHousehold(user.uid, { name });
      } else {
        if (!code.trim()) throw new Error('Please enter an invite code.');
        await joinHousehold(user.uid, { inviteCode: code });
      }
      // profile listener picks up householdId and routes into the app.
    } catch (e) {
      setError(e.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, padding: spacing.xl, justifyContent: 'center' }}
            keyboardShouldPersistTaps="handled"
          >
            <AppText variant="title">Hi {profile?.name || 'there'} 👋</AppText>
            <AppText variant="small" style={{ marginTop: spacing.xs, marginBottom: spacing.xl }}>
              Set up your flat to get started.
            </AppText>

            {/* Segmented control */}
            <View
              style={{
                flexDirection: 'row',
                backgroundColor: colors.card,
                borderRadius: 12,
                padding: 4,
                marginBottom: spacing.xl,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              {[
                { key: 'create', label: 'Create' },
                { key: 'join', label: 'Join' },
              ].map((t) => (
                <TouchableOpacity
                  key={t.key}
                  onPress={() => {
                    setTab(t.key);
                    setError('');
                  }}
                  style={{
                    flex: 1,
                    paddingVertical: spacing.md,
                    borderRadius: 9,
                    backgroundColor: tab === t.key ? colors.accent : 'transparent',
                    alignItems: 'center',
                  }}
                >
                  <AppText
                    variant="body"
                    color={tab === t.key ? '#fff' : colors.textMuted}
                    style={{ fontWeight: '700' }}
                  >
                    {t.label}
                  </AppText>
                </TouchableOpacity>
              ))}
            </View>

            {tab === 'create' ? (
              <Card>
                <Ionicons name="home" size={28} color={colors.accent} />
                <AppText variant="subheading" style={{ marginTop: spacing.md }}>
                  Create a new household
                </AppText>
                <AppText variant="small" style={{ marginBottom: spacing.lg }}>
                  You'll get an invite code to share with your roommates.
                </AppText>
                <Input
                  label="Household name"
                  placeholder="e.g. Flat 302, Whitefield"
                  value={name}
                  onChangeText={setName}
                />
              </Card>
            ) : (
              <Card>
                <Ionicons name="enter" size={28} color={colors.accent} />
                <AppText variant="subheading" style={{ marginTop: spacing.md }}>
                  Join with an invite code
                </AppText>
                <AppText variant="small" style={{ marginBottom: spacing.lg }}>
                  Ask a roommate for the 6-character code.
                </AppText>
                <Input
                  label="Invite code"
                  placeholder="e.g. K7QR2M"
                  value={code}
                  onChangeText={(t) => setCode(t.toUpperCase())}
                  autoCapitalize="characters"
                  maxLength={6}
                  style={{ letterSpacing: 4, fontWeight: '700' }}
                />
              </Card>
            )}

            {error ? (
              <AppText variant="small" color={colors.danger} style={{ marginTop: spacing.md }}>
                {error}
              </AppText>
            ) : null}

            <Button
              title={tab === 'create' ? 'Create household' : 'Join household'}
              onPress={submit}
              loading={loading}
              style={{ marginTop: spacing.xl }}
            />

            <TouchableOpacity
              onPress={() => signOut()}
              style={{ marginTop: spacing.lg, alignItems: 'center' }}
            >
              <AppText variant="small" color={colors.textMuted}>
                Log out
              </AppText>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Screen>
  );
}
