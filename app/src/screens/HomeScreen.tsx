import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ExampleChips } from '../components/ExampleChips';
import { GoalInput } from '../components/GoalInput';
import { colors, radius, spacing } from '../theme/tokens';
import type { PermissionState } from '../types';

interface Props {
  goal: string;
  setGoal: (text: string) => void;
  permissions: PermissionState;
  busy: boolean;
  serverLabel: string;
  onStart: () => void;
  onOpenPermissions: () => void;
  onOpenSettings: () => void;
}

export function HomeScreen({
  goal,
  setGoal,
  permissions,
  busy,
  serverLabel,
  onStart,
  onOpenPermissions,
  onOpenSettings,
}: Props) {
  const ready = permissions.accessibility && permissions.overlay;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <View style={styles.brandMark} />
          <Text style={styles.brandText}>AI 副驾驶</Text>
        </View>
        <TouchableOpacity onPress={onOpenSettings} style={styles.settingsButton} activeOpacity={0.85}>
          <Text style={styles.settingsText}>设置</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>你要做什么？</Text>
        <Text style={styles.heroSubtitle}>说出来，我带你操作</Text>
      </View>

      <GoalInput value={goal} onChangeText={setGoal} onSubmit={onStart} busy={busy} />
      <ExampleChips onSelect={setGoal} />

      <TouchableOpacity onPress={onOpenPermissions} style={styles.permissionBar} activeOpacity={0.85}>
        <View style={styles.permissionLeft}>
          <Text style={styles.permissionTitle}>权限状态</Text>
          <Text style={styles.permissionSub}>{ready ? '已就绪，可以开始' : '点击开启必要权限'}</Text>
        </View>
        <View style={styles.permissionDots}>
          <View style={[styles.dot, permissions.accessibility ? styles.dotOn : styles.dotOff]} />
          <View style={[styles.dot, permissions.overlay ? styles.dotOn : styles.dotOff]} />
          <Text style={styles.arrow}>›</Text>
        </View>
      </TouchableOpacity>

      <Text style={styles.footer}>服务端 {serverLabel} · 只做指引，不会代你点击</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingTop: (StatusBar.currentHeight ?? 0) + 28, paddingHorizontal: 22, paddingBottom: 40 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: {
    width: 26,
    height: 26,
    borderRadius: 9,
    backgroundColor: colors.primary,
    shadowColor: colors.cyan,
    shadowOpacity: 0.7,
    shadowRadius: 12,
  },
  brandText: { color: colors.text, fontSize: 14, fontWeight: '700', letterSpacing: 1 },
  settingsButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  settingsText: { color: colors.muted, fontSize: 12 },
  hero: { marginTop: 52, marginBottom: 28 },
  heroTitle: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 42,
    textShadowColor: colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 22,
  },
  heroSubtitle: { color: colors.muted, fontSize: 15, marginTop: 8 },
  permissionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 30,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(26,26,36,0.7)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  permissionLeft: { flex: 1 },
  permissionTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  permissionSub: { color: colors.dim, fontSize: 11, marginTop: 4 },
  permissionDots: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  dotOn: { backgroundColor: colors.green },
  dotOff: { backgroundColor: colors.amber },
  arrow: { color: colors.dim, fontSize: 22, marginLeft: 6 },
  footer: { color: colors.dim, fontSize: 11, textAlign: 'center', marginTop: 26 },
});
