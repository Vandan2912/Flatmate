// Reusable, theme-aware UI primitives used across every screen.
import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { initialsFromName } from '../utils/format';

export function Screen({ children, style, scroll }) {
  const { colors } = useTheme();
  return (
    <View style={[{ flex: 1, backgroundColor: colors.bg }, style]}>{children}</View>
  );
}

export function Card({ children, style, onPress }) {
  const { colors, radius, spacing } = useTheme();
  const cardStyle = [
    {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: spacing.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    style,
  ];
  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={cardStyle}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={cardStyle}>{children}</View>;
}

export function AppText({ children, variant = 'body', color, mono, style, ...rest }) {
  const { colors, fontSize, fontFamily } = useTheme();
  const variants = {
    display: { fontSize: fontSize.display, fontFamily: fontFamily.extraBold, letterSpacing: -1, color: colors.text },
    title: { fontSize: fontSize.xxl, fontFamily: fontFamily.bold, letterSpacing: -0.6, color: colors.text },
    heading: { fontSize: fontSize.xl, fontFamily: fontFamily.bold, color: colors.text },
    subheading: { fontSize: fontSize.lg, fontFamily: fontFamily.semiBold, color: colors.text },
    body: { fontSize: fontSize.md, fontFamily: fontFamily.medium, color: colors.text },
    small: { fontSize: fontSize.sm, fontFamily: fontFamily.medium, color: colors.textMuted },
    tiny: { fontSize: fontSize.xs, fontFamily: fontFamily.semiBold, color: colors.textFaint },
  };
  const monoOverride = mono
    ? { fontFamily: fontFamily.monoSemiBold, fontVariant: ['tabular-nums'] }
    : null;
  return (
    <Text style={[variants[variant], monoOverride, color ? { color } : null, style]} {...rest}>
      {children}
    </Text>
  );
}

export function Button({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  style,
  icon,
}) {
  const { colors, radius, spacing, fontSize, fontFamily } = useTheme();
  const isPrimary = variant === 'primary';
  const isGhost = variant === 'ghost';
  const isDanger = variant === 'danger';

  const bg = isPrimary
    ? colors.accent
    : isDanger
    ? colors.danger
    : isGhost
    ? 'transparent'
    : colors.accentSoft;
  const fg = isPrimary || isDanger ? '#fff' : colors.accent;
  const shadowColor = isPrimary ? colors.accent : isDanger ? colors.danger : 'transparent';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        {
          backgroundColor: bg,
          borderRadius: radius.md + 2,
          paddingVertical: spacing.md + 2,
          paddingHorizontal: spacing.lg,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: spacing.xs,
          opacity: disabled ? 0.5 : 1,
          borderWidth: isGhost ? StyleSheet.hairlineWidth : 0,
          borderColor: colors.border,
          shadowColor,
          shadowOpacity: isPrimary || isDanger ? 0.5 : 0,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 8 },
          elevation: isPrimary || isDanger ? 4 : 0,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon}
          <Text style={{ color: fg, fontFamily: fontFamily.bold, fontSize: fontSize.md }}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

export function Input({ label, style, ...props }) {
  const { colors, radius, spacing, fontSize, fontFamily } = useTheme();
  return (
    <View style={{ marginBottom: spacing.md }}>
      {label ? (
        <Text
          style={{
            color: colors.textMuted,
            fontSize: fontSize.sm,
            marginBottom: spacing.xs,
            fontFamily: fontFamily.semiBold,
          }}
        >
          {label}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textFaint}
        style={[
          {
            backgroundColor: colors.inputBg,
            borderRadius: radius.md,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md + 2,
            fontSize: fontSize.md,
            fontFamily: fontFamily.medium,
            color: colors.text,
          },
          style,
        ]}
        {...props}
      />
    </View>
  );
}

const AVATAR_PALETTE = ['#7C7BF7', '#E58AB6', '#34D0C0', '#F4B740', '#4ADE80', '#9C8CF7'];

export function Avatar({ name, size = 40, userId, colorSeed }) {
  const seed = (colorSeed || userId || name || '')
    .split('')
    .reduce((a, c) => a + c.charCodeAt(0), 0);
  const bg = AVATAR_PALETTE[seed % AVATAR_PALETTE.length];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: '#fff', fontFamily: 'PlusJakartaSans_700Bold', fontSize: size * 0.4 }}>
        {initialsFromName(name)}
      </Text>
    </View>
  );
}

export function ProgressBar({ value, total, color }) {
  const { colors, radius } = useTheme();
  const pct = total > 0 ? Math.min(1, value / total) : 0;
  return (
    <View
      style={{
        height: 8,
        backgroundColor: colors.border,
        borderRadius: radius.pill,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${pct * 100}%`,
          height: '100%',
          backgroundColor: color || colors.accent,
          borderRadius: radius.pill,
        }}
      />
    </View>
  );
}

export function Divider() {
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border,
        marginVertical: spacing.sm,
      }}
    />
  );
}

export function EmptyState({ icon, title, subtitle }) {
  const { spacing } = useTheme();
  return (
    <View style={{ alignItems: 'center', padding: spacing.xxl }}>
      {icon}
      <AppText variant="subheading" style={{ marginTop: spacing.md, textAlign: 'center' }}>
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="small" style={{ marginTop: spacing.xs, textAlign: 'center' }}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

export function Loading({ label }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
      <ActivityIndicator color={colors.accent} size="large" />
      {label ? (
        <AppText variant="small" style={{ marginTop: spacing.md }}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

export function Chip({ label, active, onPress, color }) {
  const { colors, radius, spacing, fontSize, fontFamily } = useTheme();
  const activeColor = color || colors.accent;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs + 2,
        borderRadius: radius.pill,
        backgroundColor: active ? withAlpha(activeColor, 0.16) : colors.card,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: active ? 'transparent' : colors.border,
        marginRight: spacing.sm,
        marginBottom: spacing.sm,
      }}
    >
      <Text
        style={{
          color: active ? activeColor : color || colors.text,
          fontSize: fontSize.sm,
          fontFamily: fontFamily.semiBold,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// Converts a #RRGGBB hex color to an rgba() string — used for soft-tint fills
// (active chips, module-colored icon badges) that must stay legible in both themes.
export function withAlpha(hex, alpha) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
