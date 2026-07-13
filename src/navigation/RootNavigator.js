// Root navigator. Routes based on session state:
//   Firebase not configured -> SetupNeeded
//   no user                 -> Auth
//   user but no household    -> HouseholdSetup
//   fully set up             -> main Tab navigator
import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeContext';
import { useSession } from '../store/session';
import { Loading } from '../components/ui';
import { Screen } from '../components/ui';
import AuthScreen from '../screens/auth/AuthScreen';
import HouseholdSetupScreen from '../screens/household/HouseholdSetupScreen';
import SetupNeededScreen from '../screens/SetupNeededScreen';
import TabNavigator from './TabNavigator';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { isDark, colors } = useTheme();
  const { initializing, user, profile, household, firebaseReady, init } = useSession();

  useEffect(() => {
    const unsub = init();
    return () => unsub && unsub();
  }, []);

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      primary: colors.accent,
    },
  };

  let content;
  if (!firebaseReady) {
    content = <Stack.Screen name="SetupNeeded" component={SetupNeededScreen} />;
  } else if (initializing) {
    content = (
      <Stack.Screen name="Loading">
        {() => (
          <Screen>
            <Loading label="Loading FlatSync…" />
          </Screen>
        )}
      </Stack.Screen>
    );
  } else if (!user) {
    content = <Stack.Screen name="Auth" component={AuthScreen} />;
  } else if (!household || !profile?.householdId) {
    content = <Stack.Screen name="HouseholdSetup" component={HouseholdSetupScreen} />;
  } else {
    content = <Stack.Screen name="Main" component={TabNavigator} />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>{content}</Stack.Navigator>
    </NavigationContainer>
  );
}
