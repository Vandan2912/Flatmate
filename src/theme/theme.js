// Central theme: "Warm Co-living" system — trust-violet primary, a distinct
// accent per module, dark-first neutrals mirrored to light.
// Consumed via ThemeProvider (src/theme/ThemeContext.js).

export const ACCENT = '#5D5CE6'; // light mode primary (darkened for 4.5:1 on white)
export const ACCENT_DARK = '#7C7BF7'; // dark mode primary

// Per-module accents — each screen area gets its own identity instead of one
// flat color everywhere. Dark values match the design doc; light values are
// deepened for legibility on white.
export const moduleColorsDark = {
  expenses: '#7C7BF7',
  checklist: '#F4B740',
  utilities: '#34D0C0',
  grocery: '#4ADE80',
  personal: '#E58AB6',
};

export const moduleColorsLight = {
  expenses: '#5D5CE6',
  checklist: '#C77F17',
  utilities: '#0E9C8E',
  grocery: '#1BA34E',
  personal: '#CE5C97',
};

export const lightColors = {
  accent: ACCENT,
  accentSoft: '#EEF2FF',
  bg: '#F7F8FA',
  card: '#FFFFFF',
  border: '#E5E7EB',
  text: '#111827',
  textMuted: '#6B7280',
  textFaint: '#9CA3AF',
  success: '#1BA34E',
  successSoft: '#ECFDF5',
  danger: '#DC5548',
  dangerSoft: '#FEF2F2',
  warning: '#B27A08',
  warningSoft: '#FFFBEB',
  inputBg: '#FFFFFF',
  fab: ACCENT,
  ...moduleColorsLight,
};

export const darkColors = {
  accent: ACCENT_DARK,
  accentSoft: '#1E1B4B',
  bg: '#0E1016',
  card: '#171A22',
  border: '#2A2E3A',
  text: '#F3F4F7',
  textMuted: '#9CA2B0',
  textFaint: '#6B7180',
  success: '#34D399',
  successSoft: '#0C2C22',
  danger: '#F97066',
  dangerSoft: '#2C1414',
  warning: '#FBBF24',
  warningSoft: '#2C2411',
  inputBg: '#1B2230',
  fab: ACCENT_DARK,
  elevated: '#1E212B',
  ...moduleColorsDark,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 34,
};

// Plus Jakarta Sans for UI/display text, IBM Plex Mono for currency, meter
// readings and the invite code — anywhere digits need to line up (tabular-nums).
export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
  mono: 'IBMPlexMono_500Medium',
  monoSemiBold: 'IBMPlexMono_600SemiBold',
};
