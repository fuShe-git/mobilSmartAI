import { useCallback, useEffect, useRef, useState } from 'react';
import { GuidanceNative } from '../native/GuidanceNative';
import type { GuidanceStatus, HintPayload, LogEntry, SceneInfo } from '../types';

function now(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

export function useGuidanceSession(serverUrl: string) {
  const [status, setStatus] = useState<GuidanceStatus>({ state: 'idle' });
  const [hint, setHint] = useState<HintPayload | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const sessionIdRef = useRef<string | null>(null);

  const pushLog = useCallback((text: string, level: LogEntry['level'] = 'info') => {
    setLogs((prev) => [
      ...prev.slice(-79),
      { id: `${Date.now()}-${Math.random()}`, time: now(), text, level },
    ]);
  }, []);

  useEffect(() => {
    const offHint = GuidanceNative.onHint((next) => {
      setHint(next);
      pushLog(`[${next.reason}] ${next.tip}`, next.status === 'blocked' ? 'error' : 'info');
    });
    const offStatus = GuidanceNative.onStatus((next) => {
      setStatus(next);
      if (next.message) pushLog(next.message, next.state === 'error' ? 'error' : 'info');
    });
    return () => {
      offHint();
      offStatus();
    };
  }, [pushLog]);

  const start = useCallback(
    async (goal: string, scene: SceneInfo) => {
      setHint(null);
      setLogs([]);
      setStatus({ state: 'running', message: '正在生成操作方案…' });
      pushLog(`目标：${goal}`);
      try {
        const result = await GuidanceNative.startSession({
          goal,
          serverBaseUrl: serverUrl,
          sceneId: scene.id,
          targetPackage: scene.appPackage ?? '',
        });
        sessionIdRef.current = result.sessionId;
        pushLog(`会话已建立 ${result.sessionId}`, 'success');
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setStatus({ state: 'error', message });
        pushLog(message, 'error');
      }
    },
    [pushLog, serverUrl],
  );

  const stop = useCallback(() => {
    GuidanceNative.stopSession();
    sessionIdRef.current = null;
    setStatus({ state: 'idle' });
    pushLog('已停止指引');
  }, [pushLog]);

  return { status, hint, logs, sessionId: sessionIdRef.current, start, stop };
}
