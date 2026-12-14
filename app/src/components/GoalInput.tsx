import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';
import { GradientButton } from './GradientButton';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  busy?: boolean;
}

export function GoalInput({ value, onChangeText, onSubmit, busy }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, focused && styles.focused]}>
      <Text style={styles.label}>你想让我带你做什么？</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        multiline
        maxLength={300}
        placeholder="例如：帮我加微信好友，手机号 13800138000"
        placeholderTextColor={colors.dim}
        style={styles.input}
        textAlignVertical="top"
      />
      <View style={styles.footer}>
        <Text style={styles.counter}>{value.length}/300</Text>
        <GradientButton title={busy ? '生成中…' : '开始指引'} onPress={onSubmit} compact disabled={busy || !value.trim()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: 'rgba(18,18,27,0.9)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    shadowColor: colors.primary,
    shadowOpacity: 0.18,
    shadowRadius: 26,
    elevation: 10,
  },
  focused: {
    borderColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOpacity: 0.28,
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  input: {
    minHeight: 96,
    color: colors.text,
    fontSize: 16,
    lineHeight: 24,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  counter: {
    color: colors.dim,
    fontSize: 12,
  },
});
