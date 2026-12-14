import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { LiveLog } from '../components/LiveLog';
import { ProgressRing } from '../components/ProgressRing';
import { StepTimeline } from '../components/StepTimeline';
import { colors, spacing } from '../theme/tokens';
import type { GuidanceStatus, HintPayload, LogEntry } from '../types';

interface Props {
  status: GuidanceStatus;
  hint: HintPayload | null;
  logs: LogEntry[];
  goal: string;
  debug: boolean;
  onStop: () => void;
}

export function SessionScreen({ status, hint, logs, goal, debug, onStop }: Props) {
  const stateLabel =
    status.state === 'running' ? '指引中' :
    status.state === 'done' ? '已完成' :
    status.state === 'error' ? '遇到问题' : '已停止';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>当前任务</Text>
          <Text style={styles.goal} numberOfLines={2}>{goal}</Text>
          <Text style={[styles.state, status.state === 'error' && styles.stateError]}>{stateLabel}</Text>
        </View>
        <ProgressRing
          current={hint?.progress.current ?? 0}
          total={hint?.progress.total ?? 0}
        />
      </View>

      <GlassCard strong style={styles.tipCard}>
        <Text style={styles.tipLabel}>下一步</Text>
        <Text style={styles.tip}>
          {hint?.tip ?? status.message ?? '正在分析当前界面…'}
        </Text>
        {hint && (
          <Text style={styles.tipMeta}>
            步骤 {hint.stepIndex + 1} · {hint.reason === 'local_match' ? '界面匹配' : hint.reason === 'llm_fallback' ? 'AI 决策' : hint.reason}
          </Text>
        )}
      </GlassCard>

      <GlassCard style={styles.planCard}>
        <Text style={styles.sectionTitle}>操作步骤</Text>
        <StepTimeline plan={hint?.plan ?? []} current={hint?.stepIndex ?? 0} />
      </GlassCard>

      <Text style={styles.sectionTitle}>实时日志</Text>
      <LiveLog logs={logs} />

      {debug && hint && (
        <GlassCard style={styles.debugCard}>
          <Text style={styles.sectionTitle}>决策详情</Text>
          <Text style={styles.debugText}>{JSON.stringify(hint, null, 2)}</Text>
        </GlassCard>
      )}

      <View style={styles.stopWrap}>
        <GradientButton title="停止指引" onPress={onStop} danger />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingTop: (StatusBar.currentHeight ?? 0) + 28, paddingHorizontal: 22, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  headerText: { flex: 1, paddingRight: 14 },
  eyebrow: { color: colors.dim, fontSize: 11, letterSpacing: 2 },
  goal: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 6, lineHeight: 27 },
  state: { color: colors.cyan, fontSize: 12, marginTop: 8 },
  stateError: { color: colors.red },
  tipCard: { padding: spacing.lg, marginBottom: spacing.md },
  tipLabel: { color: colors.cyan, fontSize: 11, letterSpacing: 2, marginBottom: 10 },
  tip: { color: colors.text, fontSize: 18, lineHeight: 26, fontWeight: '600' },
  tipMeta: { color: colors.dim, fontSize: 11, marginTop: 12 },
  planCard: { padding: spacing.lg, marginBottom: spacing.lg },
  sectionTitle: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: spacing.md },
  debugCard: { padding: spacing.md, marginTop: spacing.md },
  debugText: { color: colors.dim, fontFamily: 'monospace', fontSize: 10, lineHeight: 15 },
  stopWrap: { marginTop: spacing.lg },
});
