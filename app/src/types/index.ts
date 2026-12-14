export interface PlanItem {
  id: string;
  title: string;
  done: boolean;
}

export interface HintPayload {
  status: 'guiding' | 'done' | 'blocked';
  stepIndex: number;
  stepTitle: string;
  tip: string;
  targetNodeId: string | null;
  targetBounds: [number, number, number, number] | null;
  progress: { current: number; total: number };
  plan: PlanItem[];
  reason: string;
  message: string;
}

export type GuidanceState = 'idle' | 'running' | 'paused' | 'done' | 'error';

export interface GuidanceStatus {
  state: GuidanceState;
  message?: string;
}

export interface InstalledApp {
  packageName: string;
  label: string;
}

export interface PermissionState {
  accessibility: boolean;
  overlay: boolean;
  notification: boolean;
  wechatInstalled: boolean;
  installedApps: InstalledApp[];
}

export interface ResolvedApp {
  appPackage: string | null;
  appLabel: string;
  mode: 'open_only' | 'open_and_guide';
  message: string;
}

export interface SceneInfo {
  id: string;
  name: string;
  description?: string;
  appPackage?: string;
  appLabel?: string;
  intentKeywords?: string[];
}

export interface LogEntry {
  id: string;
  time: string;
  text: string;
  level: 'info' | 'error' | 'success';
}

export type ScreenName = 'home' | 'session' | 'settings';
