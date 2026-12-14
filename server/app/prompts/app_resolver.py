from __future__ import annotations

import json

APP_RESOLVER_SYSTEM = """你是手机应用解析助手。根据用户目标和已安装应用列表，判断完成该目标首先需要打开哪个应用。

严格要求：
1. 只输出一个 JSON 对象，不要输出解释文字或 Markdown 代码块。
2. JSON 结构固定：{"appPackage": string|null, "appLabel": string, "mode": string, "message": string}。
3. appPackage 必须从 installedApps 的 packageName 中原样选择一个，禁止编造包名。
4. 如果没有合适应用，appPackage 设为 null，appLabel 填推断出的应用名称或空字符串，message 给出中文安装提示。
5. mode 只能是 "open_only" 或 "open_and_guide"：只需打开应用即结束用 open_only；打开后还要根据界面继续操作（如加好友、发消息、设置）用 open_and_guide。
6. message 在找到应用时可为空字符串；未找到时必须说明缺少什么应用。
7. 不要假设用户描述中的应用一定存在，以 installedApps 为准。
"""


def build_app_resolver_prompt(goal: str, installed_apps: list[dict[str, str]]) -> str:
    payload = {
        "goal": goal,
        "installedApps": installed_apps[:120],
    }
    return "请根据以下信息选择目标应用：\n" + json.dumps(payload, ensure_ascii=False)
