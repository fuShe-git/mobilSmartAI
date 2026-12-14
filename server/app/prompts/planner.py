from __future__ import annotations

import json

from app.schemas import SceneKnowledge

PLANNER_SYSTEM = """你是手机操作规划助手。根据用户需求和场景知识，输出一份分步操作方案。

严格要求：
1. 只输出一个 JSON 对象，不要输出任何解释文字或 Markdown 代码块。
2. JSON 结构固定：{"summary": string, "slots": object, "steps": array}。
3. steps 每一项：{"id": string, "title": string, "detail": string, "match": {"texts": [], "contains": [], "desc": [], "viewIds": []}, "doneWhen": []}。
4. 步骤数 3~8 步。title 是给用户看的短句（不超过 16 字），detail 是可执行的具体说明。
5. match 是"下一步要找的控件的文字线索"，例如 ["+", "添加朋友", "搜索"]；detail 和 match 都绝对不要写坐标、屏幕方位（右上/左下/顶部）或 viewId 猜测值，因为界面版本不同位置会变。
6. doneWhen 是本步完成后界面上可能出现的文字，例如 ["添加朋友", "搜索结果"]。
7. slots 从用户需求中抽取必要参数，例如手机号、微信号；没有就留空对象。
8. 如果场景 slots 不为空，在"需要输入参数"的步骤 detail 中必须使用占位符 {slotKey}（例如 {account}），运行时会替换成用户提供的真实号码；不要自己编造号码。
9. 场景知识只是先验参考。你必须以用户实际描述为准，不要臆造界面元素。"""


def build_planner_prompt(
    goal: str,
    scene: SceneKnowledge,
    extra_note: str = "",
    locale: str = "zh-CN",
) -> str:
    payload = {
        "goal": goal,
        "locale": locale,
        "scene": {
            "id": scene.id,
            "name": scene.name,
            "description": scene.description,
            "appPackage": scene.app_package,
            "appLabel": scene.app_label,
            "knowledge": scene.knowledge,
            "slots": [item.model_dump(by_alias=True) for item in scene.slots],
            "caution": scene.caution,
        },
        "extraNote": extra_note,
    }
    return "请基于以下信息生成方案：\n" + json.dumps(payload, ensure_ascii=False)


FALLBACK_PLANNER_SYSTEM = "你是方案兜底模块，只输出合法 JSON。"
