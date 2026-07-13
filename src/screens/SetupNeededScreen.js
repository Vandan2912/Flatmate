// Friendly gate shown when Firebase env vars are missing, so the app doesn't
// crash on first run before the developer has added their .env.
import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { Screen, AppText, Card } from '../components/ui';

export default function SetupNeededScreen() {
  const { colors, spacing } = useTheme();
  return (
    <Screen>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, flexGrow: 1, justifyContent: 'center' }}>
          <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
            <Ionicons name="construct" size={48} color={colors.warning} />
            <AppText variant="title" style={{ marginTop: spacing.md }}>
              Almost there
            </AppText>
          </View>
          <Card>
            <AppText variant="subheading">Add your Firebase config</AppText>
            <AppText variant="small" style={{ marginTop: spacing.sm }}>
              FlatSync needs a Firebase project to store data and handle login.
            </AppText>
            <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
              <Step n={1} text="Create a Firebase project at console.firebase.google.com" />
              <Step n={2} text="Add a Web app and enable Email/Password auth + Firestore" />
              <Step n={3} text="Copy .env.example to .env and paste your config values" />
              <Step n={4} text="Restart the Expo server (press r) to reload config" />
            </View>
          </Card>
        </ScrollView>
      </SafeAreaView>
    </Screen>
  );
}

function Step({ n, text }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: colors.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: spacing.sm,
        }}
      >
        <AppText variant="tiny" color={colors.accent} style={{ fontWeight: '800' }}>
          {n}
        </AppText>
      </View>
      <AppText variant="small" style={{ flex: 1 }}>
        {text}
      </AppText>
    </View>
  );
}
