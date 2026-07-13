// Bottom-tab navigator — the main app shell once a user has a household.
import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import HomeStack from './HomeStack';
import ExpensesStack from './ExpensesStack';
import ChecklistStack from './ChecklistStack';
import GroceryScreen from '../screens/app/GroceryScreen';
import PersonalStack from './PersonalStack';
import { useReminders } from '../utils/useReminders';
import { useNotifPrefs } from '../store/notificationPrefs';

const Tab = createBottomTabNavigator();

const ICONS = {
  Home: 'grid',
  Expenses: 'cash',
  Checklist: 'checkbox',
  Grocery: 'cart',
  Personal: 'person',
};

export default function TabNavigator() {
  const { colors } = useTheme();
  const loadPrefs = useNotifPrefs((s) => s.load);

  // Load saved notification prefs once, then keep reminders synced to data.
  useEffect(() => {
    loadPrefs();
  }, [loadPrefs]);
  useReminders();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons
            name={focused ? ICONS[route.name] : `${ICONS[route.name]}-outline`}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Expenses" component={ExpensesStack} />
      <Tab.Screen name="Checklist" component={ChecklistStack} />
      <Tab.Screen name="Grocery" component={GroceryScreen} options={{ title: 'Grocery' }} />
      <Tab.Screen name="Personal" component={PersonalStack} />
    </Tab.Navigator>
  );
}
