from __future__ import annotations

import json

from app.schemas import Plan, ScreenSnapshot

DECIDER_SYSTEM = """你是手机操作指引的实时决策器。你要根据"当前真实界面"决定下一步该提示用户点哪里。

严格要求：
1. 只输出一个 JSON 对象：{"targetNodeId": string|null, "tip": string, "stepIndex": integer, "status": "guiding"|"done"|"blocked", "planPatch": array, "reason": string}。
2. targetNodeId 必须来自我给你的候选 nodeId 列表，绝不能编造。找不到合适控件时为 null。
3. 当前界面的控件位置和文字是唯一事实来源。即使原计划说"点右上角+"，如果实际界面"+"在左上角，也必须提示左上角，并指向真实控件。
4. tip 是给用户看的短句（不超过 30 字），要包含控件上实际可见的文字或可辨认的位置描述。
5. status：任务完成填 done；遇到无法继续的障碍（例如账号不存在、需要验证码）填 blocked；其余填 guiding。
6. planPatch 只有在你需要修改后续步骤时才给出新步骤数组，否则给空数组。
7. 不要要求用户做危险操作，不要提示输入密码。"""


def build_decider_prompt(
    goal: str,
    plan: Plan,
    step_index: int,
    snapshot: ScreenSnapshot,
    recent_tips: list[str],
) -> str:
    payload = {
        "goal": goal,
        "plan": plan.model_dump(by_alias=True),
        "currentStepIndex": step_index,
        "snapshot": snapshot.model_dump(by_alias=True, exclude_none=True),
        "candidateNodeIds": [node.i for node in snapshot.nodes],
        "recentTips": recent_tips[-3:],
    }
    return "请决定下一步指引：\n" + json.dumps(payload, ensure_ascii=False)
