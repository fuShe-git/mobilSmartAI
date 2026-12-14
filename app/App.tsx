import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { PermissionSheet } from './src/components/PermissionSheet';
import { BUILTIN_SCENES, DEFAULT_SERVER_URL, resolveScene } from './src/config/scenes';
import { useGuidanceSession } from './src/hooks/useGuidanceSession';
import { GuidanceNative } from './src/native/GuidanceNative';
import { HomeScreen } from './src/screens/HomeScreen';
import { SessionScreen } from './src/screens/SessionScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { resolveApp } from './src/services/appResolver';
import { colors } from './src/theme/tokens';
import type { PermissionState, ScreenName } from './src/types';

const INITIAL_PERMISSIONS: PermissionState = {
  accessibility: false,
  overlay: false,
  notification: true,
  wechatInstalled: false,
  installedApps: [],
};

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('home');
  const [goal, setGoal] = useState('');
  const [permissions, setPermissions] = useState<PermissionState>(INITIAL_PERMISSIONS);
  const [showPermissions, setShowPermissions] = useState(false);
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [debug, setDebug] = useState(false);
  const [notice, setNotice] = useState('');

  const session = useGuidanceSession(serverUrl);

  const refreshPermissions = useCallback(async () => {
    const next = await GuidanceNative.checkPermissions();
    setPermissions(next);
    return next;
  }, []);

  useEffect(() => {
    refreshPermissions();
  }, [refreshPermissions]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const start = useCallback(async () => {
    if (!goal.trim()) return;
    const next = await refreshPermissions();
    if (!next.accessibility || !next.overlay) {
      setShowPermissions(true);
      return;
    }

    const installedApps = next.installedApps ?? [];
    setNotice('正在分析目标应用…');
    try {
      const resolved = await resolveApp(goal, installedApps, serverUrl);
      if (!resolved.appPackage) {
        setNotice(resolved.message || '未找到可完成该目标的应用');
        return;
      }
      if (!installedApps.some((app) => app.packageName === resolved.appPackage)) {
        setNotice(resolved.message || `未检测到${resolved.appLabel || '目标应用'}`);
        return;
      }

      await GuidanceNative.openApp(resolved.appPackage);
      const appLabel = resolved.appLabel || '目标应用';
      if (resolved.mode === 'open_only') {
        setNotice(`已打开${appLabel}`);
        return;
      }

      const scene = resolveScene(goal);
      setScreen('session');
      await session.start(goal, {
        ...scene,
        appPackage: resolved.appPackage,
        appLabel,
      });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error));
    }
  }, [goal, refreshPermissions, serverUrl, session]);

  const stop = useCallback(() => {
    session.stop();
    setScreen('home');
  }, [session]);

  const openPermissionSettings = useCallback(
    (which: 'accessibility' | 'overlay' | 'notification') => {
      GuidanceNative.openSettings(which);
      setTimeout(refreshPermissions, 900);
    },
    [refreshPermissions],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <View style={styles.background} pointerEvents="none">
        <View style={[styles.orb, styles.orbTop]} />
        <View style={[styles.orb, styles.orbBottom]} />
      </View>

      {screen === 'home' && (
        <HomeScreen
          goal={goal}
          setGoal={setGoal}
          permissions={permissions}
          busy={session.status.state === 'running' && !session.hint}
          serverLabel={serverUrl.replace(/^https?:\/\//, '')}
          onStart={start}
          onOpenPermissions={() => setShowPermissions(true)}
          onOpenSettings={() => setScreen('settings')}
        />
      )}

      {screen === 'session' && (
        <SessionScreen
          status={session.status}
          hint={session.hint}
          logs={session.logs}
          goal={goal}
          debug={debug}
          onStop={stop}
        />
      )}

      {screen === 'settings' && (
        <SettingsScreen
          serverUrl={serverUrl}
          setServerUrl={setServerUrl}
          debug={debug}
          setDebug={setDebug}
          permissions={permissions}
          scenes={BUILTIN_SCENES}
          onRecheck={refreshPermissions}
          onBack={() => setScreen('home')}
        />
      )}

      <PermissionSheet
        visible={showPermissions}
        permissions={permissions}
        onClose={() => setShowPermissions(false)}
        onOpen={openPermissionSettings}
      />

      {notice !== '' && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{notice}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  background: { position: 'absolute', inset: 0, overflow: 'hidden' },
  orb: { position: 'absolute', borderRadius: 999 },
  orbTop: {
    width: 340,
    height: 340,
    top: -150,
    right: -120,
    backgroundColor: colors.primary,
    opacity: 0.2,
  },
  orbBottom: {
    width: 300,
    height: 300,
    bottom: -140,
    left: -130,
    backgroundColor: colors.cyan,
    opacity: 0.11,
  },
  toast: {
    position: 'absolute',
    left: 22,
    right: 22,
    bottom: 34,
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(26,26,36,0.96)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.5)',
  },
  toastText: { color: colors.text, fontSize: 13, textAlign: 'center' },
});
