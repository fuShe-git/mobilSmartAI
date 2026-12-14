import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';
import type { PermissionState } from '../types';
import { PermissionCard } from './PermissionCard';

interface Props {
  visible: boolean;
  permissions: PermissionState;
  onClose: () => void;
  onOpen: (which: 'accessibility' | 'overlay' | 'notification') => void;
}

export function PermissionSheet({ visible, permissions, onClose, onOpen }: Props) {
  const ready = permissions.accessibility && permissions.overlay;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{ready ? '权限已就绪' : '还差两步就能开始'}</Text>
          <Text style={styles.subtitle}>
            我们只读取界面元素用于生成提示，不会自动点击任何按钮。
          </Text>
          <PermissionCard
            symbol="◎"
            title="无障碍服务"
            description="让 AI 看到当前界面的文字和按钮"
            granted={permissions.accessibility}
            onOpen={() => onOpen('accessibility')}
          />
          <PermissionCard
            symbol="◈"
            title="悬浮窗"
            description="在目标应用上方画出高亮提示"
            granted={permissions.overlay}
            onOpen={() => onOpen('overlay')}
          />
          <PermissionCard
            symbol="◉"
            title="通知权限"
            description="保持指引服务在后台运行"
            granted={permissions.notification}
            onOpen={() => onOpen('notification')}
          />
          <TouchableOpacity onPress={onClose} style={styles.done} activeOpacity={0.85}>
            <Text style={styles.doneText}>完成</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.68)' },
  sheet: {
    backgroundColor: colors.cardSolid,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.dim,
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  done: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    marginTop: spacing.sm,
  },
  doneText: { color: '#FFFFFF', fontWeight: '700' },
});
