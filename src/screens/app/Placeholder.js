// Temporary placeholder used for tabs not yet built in this phase.
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, EmptyState } from '../../components/ui';

export default function Placeholder({ title, icon = 'sparkles', subtitle }) {
  const { colors } = useTheme();
  return (
    <Screen>
      <SafeAreaView style={{ flex: 1, justifyContent: 'center' }}>
        <EmptyState
          icon={<Ionicons name={icon} size={44} color={colors.accent} />}
          title={title}
          subtitle={subtitle || 'Coming in a later build phase.'}
        />
      </SafeAreaView>
    </Screen>
  );
}
