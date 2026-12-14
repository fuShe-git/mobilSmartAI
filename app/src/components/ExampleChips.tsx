import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';
import { EXAMPLES } from '../config/scenes';

interface Props {
  onSelect: (text: string) => void;
}

export function ExampleChips({ onSelect }: Props) {
  return (
    <View style={styles.container}>
      {EXAMPLES.map((text, index) => (
        <TouchableOpacity
          key={text}
          onPress={() => onSelect(text)}
          activeOpacity={0.8}
          style={[styles.chip, index === 0 && styles.primaryChip]}
        >
          <Text style={[styles.text, index === 0 && styles.primaryText]}>{shorten(text)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function shorten(text: string): string {
  return text.length > 14 ? text.slice(0, 14) + '…' : text;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(26,26,38,0.86)',
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.2)',
  },
  primaryChip: {
    borderColor: colors.cyan,
    backgroundColor: 'rgba(34,211,238,0.08)',
  },
  text: {
    color: colors.muted,
    fontSize: 12,
  },
  primaryText: {
    color: colors.cyan,
  },
});
