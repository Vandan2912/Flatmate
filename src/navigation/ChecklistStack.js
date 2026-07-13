// Stack for the Checklist tab: list -> add/edit item.
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeContext';
import ChecklistScreen from '../screens/app/ChecklistScreen';
import ChecklistItemScreen from '../screens/app/ChecklistItemScreen';

const Stack = createNativeStackNavigator();

export default function ChecklistStack() {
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
      <Stack.Screen name="ChecklistList" component={ChecklistScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AddChecklistItem" component={ChecklistItemScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="ChecklistItemDetail" component={ChecklistItemScreen} />
    </Stack.Navigator>
  );
}
