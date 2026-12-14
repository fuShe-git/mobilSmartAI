import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme/tokens';
import type { PlanItem } from '../types';

interface Props {
  plan: PlanItem[];
  current: number;
}

export function StepTimeline({ plan, current }: Props) {
  return (
    <View>
      {plan.map((step, index) => {
        const active = index === current;
        const done = step.done;
        return (
          <View key={step.id} style={styles.row}>
            <View style={styles.rail}>
              <View style={[styles.dot, active && styles.dotActive, done && styles.dotDone]}>
                <Text style={styles.dotText}>{done ? '✓' : index + 1}</Text>
              </View>
              {index < plan.length - 1 && <View style={styles.line} />}
            </View>
            <View style={styles.content}>
              <Text style={[styles.title, active && styles.titleActive, done && styles.titleDone]}>
                {step.title}
              </Text>
              {active && <Text style={styles.currentTag}>当前步骤</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', minHeight: 52 },
  rail: { width: 30, alignItems: 'center' },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.dim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: {
    borderColor: colors.cyan,
    backgroundColor: 'rgba(34,211,238,0.14)',
    shadowColor: colors.cyan,
    shadowOpacity: 0.6,
    shadowRadius: 10,
  },
  dotDone: { borderColor: colors.green, backgroundColor: 'rgba(34,197,94,0.14)' },
  dotText: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  line: { width: 1, flex: 1, backgroundColor: 'rgba(107,107,123,0.3)', marginVertical: 4 },
  content: { flex: 1, paddingLeft: spacing.sm, paddingBottom: spacing.md },
  title: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  titleActive: { color: colors.text, fontWeight: '700' },
  titleDone: { color: colors.dim, textDecorationLine: 'line-through' },
  currentTag: { color: colors.cyan, fontSize: 11, marginTop: 3 },
});
