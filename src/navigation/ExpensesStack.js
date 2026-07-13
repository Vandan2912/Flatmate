// Stack for the Expenses tab.
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeContext';
import ExpensesListScreen from '../screens/app/ExpensesListScreen';
import AddExpenseScreen from '../screens/app/AddExpenseScreen';
import ExpenseDetailScreen from '../screens/app/ExpenseDetailScreen';
import BalancesScreen from '../screens/app/BalancesScreen';
import MonthlySummaryScreen from '../screens/app/MonthlySummaryScreen';
import UtilitiesScreen from '../screens/app/UtilitiesScreen';
import LogUtilityScreen from '../screens/app/LogUtilityScreen';
import RecurringScreen from '../screens/app/RecurringScreen';

const Stack = createNativeStackNavigator();

export default function ExpensesStack() {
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
      <Stack.Screen name="ExpensesList" component={ExpensesListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ presentation: 'modal', title: 'Add Expense' }} />
      <Stack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} options={{ title: 'Expense' }} />
      <Stack.Screen name="Balances" component={BalancesScreen} options={{ title: 'Balances' }} />
      <Stack.Screen name="MonthlySummary" component={MonthlySummaryScreen} options={{ title: 'Monthly Summary' }} />
      <Stack.Screen name="Utilities" component={UtilitiesScreen} options={{ title: 'Utilities' }} />
      <Stack.Screen name="LogUtility" component={LogUtilityScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Recurring" component={RecurringScreen} options={{ title: 'Recurring expenses' }} />
    </Stack.Navigator>
  );
}
