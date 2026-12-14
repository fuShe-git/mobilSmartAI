import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';
import type { LogEntry } from '../types';

interface Props {
  logs: LogEntry[];
}

export function LiveLog({ logs }: Props) {
  const ref = useRef<ScrollView>(null);
  useEffect(() => {
    ref.current?.scrollToEnd({ animated: true });
  }, [logs]);

  return (
    <View style={styles.container}>
      <ScrollView ref={ref} style={styles.scroll} nestedScrollEnabled>
        {logs.length === 0 && <Text style={styles.empty}>等待指引…</Text>}
        {logs.map((log) => (
          <Text
            key={log.id}
            style={[
              styles.line,
              log.level === 'error' && styles.error,
              log.level === 'success' && styles.success,
            ]}
          >
            <Text style={styles.time}>{log.time} </Text>
            {log.text}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 116,
    borderRadius: radius.md,
    backgroundColor: 'rgba(8,8,14,0.82)',
    borderWidth: 1,
    borderColor: 'rgba(107,107,123,0.22)',
    padding: spacing.sm,
  },
  scroll: { flex: 1 },
  line: { color: colors.muted, fontFamily: 'monospace', fontSize: 11, lineHeight: 18 },
  time: { color: colors.dim },
  error: { color: colors.red },
  success: { color: colors.green },
  empty: { color: colors.dim, fontSize: 11 },
});
