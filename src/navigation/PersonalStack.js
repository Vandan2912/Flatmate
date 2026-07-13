// Stack for the Personal tab: private weight log -> add/edit entry.
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeContext';
import PersonalScreen from '../screens/app/PersonalScreen';
import AddWeightScreen from '../screens/app/AddWeightScreen';

const Stack = createNativeStackNavigator();

export default function PersonalStack() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="PersonalHome" component={PersonalScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AddWeight" component={AddWeightScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}
