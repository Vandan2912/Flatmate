// Combined login / sign-up screen (email + password via Firebase Auth).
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
import { Screen, AppText, Input, Button } from '../../components/ui';
import { signIn, signUp, createUserProfile, getUserProfile } from '../../services/auth';

export default function AuthScreen() {
  const { colors, spacing } = useTheme();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isSignup = mode === 'signup';

  const submit = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter email and password.');
      return;
    }
    if (isSignup && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    setLoading(true);
    try {
      if (isSignup) {
        const user = await signUp({ email, password });
        await createUserProfile(user.uid, { name, phone });
      } else {
        const user = await signIn({ email, password });
        // ensure a profile exists (e.g. account created elsewhere)
        const existing = await getUserProfile(user.uid);
        if (!existing) {
          await createUserProfile(user.uid, { name: email.split('@')[0], phone: '' });
        }
      }
      // session store's auth listener takes over from here.
    } catch (e) {
      setError(friendlyError(e));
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
            <View style={{ alignItems: 'center', marginBottom: spacing.xxl }}>
              <View
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 20,
                  backgroundColor: colors.accent,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: spacing.lg,
                }}
              >
                <Ionicons name="home" size={38} color="#fff" />
              </View>
              <AppText variant="title">FlatSync</AppText>
              <AppText variant="small" style={{ marginTop: spacing.xs }}>
                One place for your flat's money, bills & chores
              </AppText>
            </View>

            {isSignup && (
              <>
                <Input
                  label="Your name"
                  placeholder="e.g. Vandan"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
                <Input
                  label="Phone (optional)"
                  placeholder="e.g. +91 90000 00000"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </>
            )}
            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Input
              label="Password"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {error ? (
              <AppText variant="small" color={colors.danger} style={{ marginBottom: spacing.md }}>
                {error}
              </AppText>
            ) : null}

            <Button
              title={isSignup ? 'Create account' : 'Log in'}
              onPress={submit}
              loading={loading}
            />

            <TouchableOpacity
              onPress={() => {
                setMode(isSignup ? 'login' : 'signup');
                setError('');
              }}
              style={{ marginTop: spacing.lg, alignItems: 'center' }}
            >
              <AppText variant="small">
                {isSignup ? 'Already have an account? ' : "Don't have an account? "}
                <AppText variant="small" color={colors.accent} style={{ fontWeight: '700' }}>
                  {isSignup ? 'Log in' : 'Sign up'}
                </AppText>
              </AppText>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Screen>
  );
}

function friendlyError(e) {
  const code = e?.code || '';
  if (code.includes('email-already-in-use')) return 'That email is already registered. Try logging in.';
  if (code.includes('invalid-email')) return 'That email address looks invalid.';
  if (code.includes('weak-password')) return 'Password should be at least 6 characters.';
  if (code.includes('invalid-credential') || code.includes('wrong-password'))
    return 'Incorrect email or password.';
  if (code.includes('user-not-found')) return 'No account found with that email.';
  if (code.includes('too-many-requests')) return 'Too many attempts. Try again later.';
  return e?.message || 'Something went wrong. Please try again.';
}
