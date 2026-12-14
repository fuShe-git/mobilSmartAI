import { NativeEventEmitter, NativeModules, Platform } from 'react-native';
import type { GuidanceStatus, HintPayload, InstalledApp, PermissionState } from '../types';

interface NativeGuidanceModule {
  checkPermissions(): Promise<PermissionState>;
  openSettings(which: 'accessibility' | 'overlay' | 'notification'): void;
  openApp(packageName: string): Promise<boolean>;
  startSession(
    goal: string,
    serverBaseUrl: string,
    sceneId: string,
    targetPackage: string,
  ): Promise<{ sessionId: string }>;
  stopSession(): void;
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

const Native = NativeModules.GuidanceModule as NativeGuidanceModule | undefined;
const emitter = Native ? new NativeEventEmitter(Native as any) : null;

const unavailable = Platform.OS !== 'android' || !Native;

export const GuidanceNative = {
  async checkPermissions(): Promise<PermissionState> {
    if (unavailable) {
      return {
        accessibility: false,
        overlay: false,
        notification: true,
        wechatInstalled: false,
        installedApps: [] as InstalledApp[],
      };
    }
    return Native!.checkPermissions();
  },

  openSettings(which: 'accessibility' | 'overlay' | 'notification'): void {
    Native?.openSettings(which);
  },

  async openApp(packageName: string): Promise<boolean> {
    if (unavailable) throw new Error('当前平台不支持打开应用');
    const opened = await Native!.openApp(packageName);
    await new Promise<void>((resolve) => setTimeout(resolve, 800));
    return opened;
  },

  async startSession(params: {
    goal: string;
    serverBaseUrl: string;
    sceneId: string;
    targetPackage: string;
  }): Promise<{ sessionId: string }> {
    if (unavailable) throw new Error('当前平台不支持原生指引能力');
    return Native!.startSession(
      params.goal,
      params.serverBaseUrl,
      params.sceneId,
      params.targetPackage,
    );
  },

  stopSession(): void {
    Native?.stopSession();
  },

  onHint(callback: (hint: HintPayload) => void): () => void {
    const subscription = emitter?.addListener('GuidanceHint', callback);
    return () => subscription?.remove();
  },

  onStatus(callback: (status: GuidanceStatus) => void): () => void {
    const subscription = emitter?.addListener('GuidanceStatus', callback);
    return () => subscription?.remove();
  },
};
