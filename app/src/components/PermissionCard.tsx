import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

interface Props {
  title: string;
  description: string;
  granted: boolean;
  onOpen: () => void;
  symbol: string;
}

export function PermissionCard({ title, description, granted, onOpen, symbol }: Props) {
  return (
    <View style={[styles.card, granted && styles.granted]}>
      <View style={[styles.symbol, granted && styles.symbolGranted]}>
        <Text style={styles.symbolText}>{granted ? '✓' : symbol}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      {!granted && (
        <TouchableOpacity onPress={onOpen} style={styles.action} activeOpacity={0.85}>
          <Text style={styles.actionText}>去开启</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(18,18,28,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.45)',
  },
  granted: {
    borderColor: 'rgba(34,197,94,0.4)',
    backgroundColor: 'rgba(18,28,24,0.75)',
  },
  symbol: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(245,158,11,0.14)',
  },
  symbolGranted: {
    backgroundColor: 'rgba(34,197,94,0.16)',
  },
  symbolText: {
    color: colors.amber,
    fontSize: 18,
    fontWeight: '700',
  },
  body: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  description: {
    color: colors.dim,
    fontSize: 11,
    marginTop: 3,
    lineHeight: 16,
  },
  action: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
