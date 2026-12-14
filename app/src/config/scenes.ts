import type { SceneInfo } from '../types';

/**
 * MVP 内置场景目录。结构与后端 /api/v1/scenes 一致，
 * 二期切换为远程优先 + 本地兜底时只需改这里的数据来源。
 */
export const BUILTIN_SCENES: SceneInfo[] = [
  {
    id: 'wechat_add_friend',
    name: '加微信好友',
    description: '打开目标应用后，通过搜索并发送好友申请完成任务',
    intentKeywords: ['微信', '加好友', '添加朋友', '添加好友', '好友申请', '微信号', '手机号'],
  },
  {
    id: 'generic',
    name: '通用指引',
    description: '根据目标分析结果打开应用，再按当前界面继续指引',
    intentKeywords: [],
  },
];

export const GENERIC_SCENE_ID = 'generic';

export const EXAMPLES = [
  '我想拨打电话15462536256',
  '打开浏览器',
  '帮我加微信好友，手机号 13800138000',
  '添加qq好友，qq号为：2191318462',
];

export const DEFAULT_SERVER_URL = 'http://192.168.20.65:8000';

export function resolveScene(goal: string): SceneInfo {
  let best: SceneInfo | null = null;
  let bestScore = 0;
  for (const scene of BUILTIN_SCENES) {
    const score = (scene.intentKeywords ?? []).filter(
      (keyword) => keyword.length > 0 && goal.includes(keyword),
    ).length;
    if (score > bestScore) {
      best = scene;
      bestScore = score;
    }
  }
  return best ?? BUILTIN_SCENES.find((scene) => scene.id === GENERIC_SCENE_ID) ?? BUILTIN_SCENES[0];
}
