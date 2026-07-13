// Thin banner shown when the device is offline. Firestore keeps working from
// its local cache and syncs on reconnect — this just reassures the user.
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NetInfo from '@react-native-community/netinfo';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

export default function OfflineBanner() {
  const { colors } = useTheme();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setOffline(state.isConnected === false);
    });
    return unsub;
  }, []);

  if (!offline) return null;

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: colors.warning }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 6, gap: 6 }}>
        <Ionicons name="cloud-offline" size={14} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>
          Offline — changes will sync when you're back online
        </Text>
      </View>
    </SafeAreaView>
  );
}
