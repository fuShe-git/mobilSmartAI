import type { SceneInfo } from '../types';

async function request<T>(baseUrl: string, path: string): Promise<T> {
  const url = baseUrl.replace(/\/$/, '') + path;
  const response = await fetch(url, { method: 'GET' });
  if (!response.ok) throw new Error(`服务端返回 ${response.status}`);
  return (await response.json()) as T;
}

export async function checkHealth(baseUrl: string): Promise<{
  ok: boolean;
  model: string;
  llmConfigured: boolean;
  sceneCount: number;
}> {
  return request(baseUrl, '/health');
}

export async function fetchScenes(baseUrl: string): Promise<SceneInfo[]> {
  const data = await request<{ scenes: SceneInfo[] }>(baseUrl, '/api/v1/scenes');
  return data.scenes ?? [];
}
