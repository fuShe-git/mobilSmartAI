import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GlassCard } from '../components/GlassCard';
import { colors, radius, spacing } from '../theme/tokens';
import type { PermissionState, SceneInfo } from '../types';

interface Props {
  serverUrl: string;
  setServerUrl: (value: string) => void;
  debug: boolean;
  setDebug: (value: boolean) => void;
  permissions: PermissionState;
  scenes: SceneInfo[];
  onRecheck: () => void;
  onBack: () => void;
}

export function SettingsScreen({
  serverUrl,
  setServerUrl,
  debug,
  setDebug,
  permissions,
  scenes,
  onRecheck,
  onBack,
}: Props) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>‹ 返回</Text>
      </TouchableOpacity>
      <Text style={styles.title}>设置</Text>

      <GlassCard style={styles.card}>
        <Text style={styles.section}>服务端地址</Text>
        <TextInput
          value={serverUrl}
          onChangeText={setServerUrl}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
          placeholder="http://192.168.1.10:8000"
          placeholderTextColor={colors.dim}
        />
        <Text style={styles.hint}>当前默认指向 192.168.20.65:8000；路由器重连后如 IP 变化请在此修改</Text>
      </GlassCard>

      <GlassCard style={styles.card}>
        <View style={styles.row}>
          <View>
            <Text style={styles.section}>调试模式</Text>
            <Text style={styles.hint}>在会话页显示决策详情 JSON</Text>
          </View>
          <Switch value={debug} onValueChange={setDebug} trackColor={{ true: colors.primary }} />
        </View>
      </GlassCard>

      <GlassCard style={styles.card}>
        <Text style={styles.section}>场景列表</Text>
        {scenes.map((scene) => (
          <View key={scene.id} style={styles.sceneRow}>
            <View style={styles.sceneDot} />
            <View style={styles.sceneBody}>
              <Text style={styles.sceneName}>{scene.name}</Text>
              <Text style={styles.hint}>{scene.appPackage ?? '通用'} · {scene.intentKeywords?.join(' / ')}</Text>
            </View>
          </View>
        ))}
        <Text style={styles.hint}>新增场景只需添加一份知识配置，无需改动引擎。</Text>
      </GlassCard>

      <GlassCard style={styles.card}>
        <Text style={styles.section}>权限复查</Text>
        <Text style={styles.hint}>
          无障碍 {permissions.accessibility ? '已开启' : '未开启'} · 悬浮窗 {permissions.overlay ? '已开启' : '未开启'}
        </Text>
        <TouchableOpacity onPress={onRecheck} style={styles.recheck} activeOpacity={0.85}>
          <Text style={styles.recheckText}>重新检查</Text>
        </TouchableOpacity>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingTop: (StatusBar.currentHeight ?? 0) + 28, paddingHorizontal: 22, paddingBottom: 40 },
  back: { alignSelf: 'flex-start', paddingVertical: 8 },
  backText: { color: colors.cyan, fontSize: 14 },
  title: { color: colors.text, fontSize: 28, fontWeight: '700', marginBottom: spacing.lg },
  card: { padding: spacing.lg, marginBottom: spacing.md },
  section: { color: colors.text, fontSize: 15, fontWeight: '600', marginBottom: spacing.sm },
  hint: { color: colors.dim, fontSize: 11, lineHeight: 17, marginTop: 6 },
  input: {
    backgroundColor: 'rgba(8,8,14,0.8)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    color: colors.text,
    paddingHorizontal: 14,
    height: 44,
    fontSize: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  sceneRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  sceneDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.cyan, marginTop: 6 },
  sceneBody: { flex: 1 },
  sceneName: { color: colors.text, fontSize: 14, fontWeight: '600' },
  recheck: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recheckText: { color: colors.muted, fontSize: 12 },
});
