import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors, spacing, radius, fontSize, fontFamily } from './theme';

const ThemeContext = createContext(null);

const STORAGE_KEY = '@flatsync/theme'; // 'light' | 'dark' | 'system'

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState('system');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) setPreference(val);
      setLoaded(true);
    });
  }, []);

  const setThemePreference = async (pref) => {
    setPreference(pref);
    await AsyncStorage.setItem(STORAGE_KEY, pref);
  };

  const isDark =
    preference === 'system' ? systemScheme === 'dark' : preference === 'dark';

  const value = useMemo(() => {
    const colors = isDark ? darkColors : lightColors;
    return {
      colors,
      isDark,
      preference,
      setThemePreference,
      spacing,
      radius,
      fontSize,
      fontFamily,
    };
  }, [isDark, preference]);

  if (!loaded) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
