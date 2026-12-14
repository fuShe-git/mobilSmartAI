import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius } from '../theme/tokens';

interface Props extends ViewProps {
  strong?: boolean;
}

export function GlassCard({ children, style, strong, ...rest }: Props) {
  return (
    <View style={[styles.card, strong && styles.strong, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    shadowColor: colors.primary,
    shadowOpacity: 0.16,
    shadowRadius: 22,
    elevation: 10,
  },
  strong: {
    backgroundColor: 'rgba(20,20,30,0.95)',
    borderColor: 'rgba(34,211,238,0.35)',
  },
});
