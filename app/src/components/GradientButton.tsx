import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, glow } from '../theme/tokens';

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
  compact?: boolean;
}

export function GradientButton({ title, onPress, disabled, danger, compact }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      style={[
        styles.button,
        compact && styles.compact,
        danger ? styles.danger : styles.primary,
        disabled && styles.disabled,
        !danger && glow(colors.primary),
      ]}
    >
      <View style={styles.sheen} pointerEvents="none" />
      <Text style={[styles.text, compact && styles.textCompact]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
    overflow: 'hidden',
  },
  compact: {
    minHeight: 38,
    paddingHorizontal: 18,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  danger: {
    backgroundColor: colors.red,
    shadowColor: colors.red,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  disabled: {
    opacity: 0.45,
  },
  sheen: {
    position: 'absolute',
    top: -30,
    right: -20,
    width: 110,
    height: 110,
    borderRadius: 999,
    backgroundColor: colors.cyan,
    opacity: 0.22,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  textCompact: {
    fontSize: 13,
  },
});
