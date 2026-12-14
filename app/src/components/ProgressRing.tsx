import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/tokens';

interface Props {
  current: number;
  total: number;
}

export function ProgressRing({ current, total }: Props) {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <View style={styles.ring}>
      <View style={styles.inner}>
        <Text style={styles.number}>{percent}%</Text>
        <Text style={styles.caption}>{current}/{total}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 14,
  },
  inner: { alignItems: 'center' },
  number: { color: colors.text, fontSize: 15, fontWeight: '700' },
  caption: { color: colors.dim, fontSize: 10 },
});
