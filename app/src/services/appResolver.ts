import type { InstalledApp, ResolvedApp } from '../types';

interface RawResolveAppResponse {
  appPackage?: string | null;
  appLabel?: string;
  mode?: string;
  message?: string;
}

export async function resolveApp(
  goal: string,
  installedApps: InstalledApp[],
  serverUrl: string,
): Promise<ResolvedApp> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(
      `${serverUrl.trim().replace(/\/$/, '')}/api/v1/apps/resolve`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, installedApps }),
        signal: controller.signal,
      },
    );
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`目标应用分析失败：${response.status} ${text}`);
    }

    const data = JSON.parse(text) as RawResolveAppResponse;
    return {
      appPackage: data.appPackage?.trim() || null,
      appLabel: data.appLabel?.trim() || '',
      mode: data.mode === 'open_and_guide' ? 'open_and_guide' : 'open_only',
      message: data.message?.trim() || '',
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('目标应用分析超时，请稍后重试');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
