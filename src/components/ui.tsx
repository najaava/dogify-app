import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fonts, radius } from '../theme/tokens';

type PillButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'cream' | 'outlineLight' | 'outlineDark';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

export function PillButton({ label, onPress, variant = 'primary', disabled, loading, style }: PillButtonProps) {
  const bg =
    variant === 'primary' ? colors.teal : variant === 'cream' ? colors.cream : 'transparent';
  const border: ViewStyle =
    variant === 'outlineLight'
      ? { borderWidth: 1.5, borderColor: 'rgba(247,244,242,0.5)' }
      : variant === 'outlineDark'
        ? { borderWidth: 1.5, borderColor: colors.inputBorder }
        : {};
  const textColor =
    variant === 'primary' ? '#fff' : variant === 'cream' ? colors.teal : variant === 'outlineLight' ? colors.cream : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        border,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.pillLabel, { color: textColor }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Heading({ children, size = 24, color = colors.ink, style }: { children: React.ReactNode; size?: number; color?: string; style?: TextStyle }) {
  return (
    <Text style={[{ fontFamily: fonts.heading, fontSize: size, lineHeight: size * 1.15, color }, style]}>
      {children}
    </Text>
  );
}

export function Body({ children, color = colors.inkSoft, size = 14.5, weight, style }: { children: React.ReactNode; color?: string; size?: number; weight?: 'medium' | 'bold'; style?: TextStyle }) {
  const family = weight === 'bold' ? fonts.bodyBold : weight === 'medium' ? fonts.bodyMedium : fonts.body;
  return (
    <Text style={[{ fontFamily: family, fontSize: size, lineHeight: size * 1.5, color }, style]}>
      {children}
    </Text>
  );
}

export function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <View style={styles.progressRow}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[styles.progressSeg, { backgroundColor: i < step ? colors.teal : 'rgba(19,19,24,0.1)' }]}
        />
      ))}
    </View>
  );
}

export function SectionHeader({ title, actionLabel, onAction }: { title: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Heading size={17}>{title}</Heading>
      {actionLabel ? (
        <Pressable onPress={onAction}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function PlaceholderBox({ label, height, style }: { label?: string; height?: number; style?: ViewStyle }) {
  return (
    <View style={[styles.placeholder, height ? { height } : null, style]}>
      {label ? <Text style={styles.placeholderText}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  pillLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 16,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
  },
  progressSeg: {
    height: 4,
    flex: 1,
    borderRadius: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  sectionAction: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.teal,
  },
  placeholder: {
    backgroundColor: '#E7E0DA',
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  placeholderText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 10,
    color: '#8B8078',
    textAlign: 'center',
  },
});
