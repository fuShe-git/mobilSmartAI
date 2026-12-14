from __future__ import annotations

from typing import Any, Literal

from pydantic import AliasGenerator, BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class UiElement(CamelModel):
    """压缩后的界面节点。键名刻意保持简短以节省 token。"""

    i: str = Field(description="快照内唯一 nodeId")
    t: str = Field(default="", description="节点文本，密码框已置空")
    ds: str = Field(default="", description="contentDescription")
    cls: str = Field(default="", description="className")
    vid: str = Field(default="", description="viewIdResourceName")
    b: list[int] = Field(default_factory=lambda: [0, 0, 0, 0], description="[x, y, w, h]")
    clk: bool = Field(default=False, description="是否可点击")
    ed: bool = Field(default=False, description="是否可输入")


class ScreenSnapshot(CamelModel):
    pkg: str = Field(default="", description="前台包名")
    activity: str = Field(default="")
    w: int = Field(default=0)
    h: int = Field(default=0)
    d: float = Field(default=1.0)
    ts: int = Field(default=0)
    nodes: list[UiElement] = Field(default_factory=list)


class MatchHints(CamelModel):
    """本地匹配线索。知识而非脚本：仅用于加速，决策仍以真实界面为准。"""

    texts: list[str] = Field(default_factory=list)
    contains: list[str] = Field(default_factory=list)
    desc: list[str] = Field(default_factory=list)
    view_ids: list[str] = Field(default_factory=list)


class PlanStep(CamelModel):
    id: str
    title: str
    detail: str = ""
    match: MatchHints = Field(default_factory=MatchHints)
    done_when: list[str] = Field(default_factory=list, description="判定该步已完成的特征文案")


class Plan(CamelModel):
    steps: list[PlanStep] = Field(default_factory=list)
    slots: dict[str, str] = Field(default_factory=dict)
    summary: str = ""


class SceneSlot(CamelModel):
    key: str
    label: str
    required: bool = False
    pattern: str = ""


class SceneKnowledge(CamelModel):
    id: str
    name: str
    description: str = ""
    intent_keywords: list[str] = Field(default_factory=list)
    app_package: str = ""
    app_label: str = ""
    knowledge: str = ""
    slots: list[SceneSlot] = Field(default_factory=list)
    fallback_plan: list[dict[str, Any]] = Field(default_factory=list)
    caution: str = ""


class Progress(CamelModel):
    current: int = 0
    total: int = 0


class PlanView(CamelModel):
    id: str
    title: str
    done: bool = False


class HintPayload(CamelModel):
    status: Literal["guiding", "done", "blocked"] = "guiding"
    step_index: int = 0
    step_title: str = ""
    tip: str = ""
    target_node_id: str | None = None
    target_bounds: list[int] | None = None
    progress: Progress = Field(default_factory=Progress)
    plan: list[PlanView] = Field(default_factory=list)
    reason: Literal["local_match", "llm_fallback", "replanned", "text_only", "fallback_plan"] = "local_match"
    message: str = ""


class InstalledAppSchema(CamelModel):
    package_name: str
    label: str = ""


class ResolveAppRequest(CamelModel):
    goal: str = Field(min_length=1, max_length=500)
    installed_apps: list[InstalledAppSchema] = Field(default_factory=list)


class ResolveAppResponse(CamelModel):
    app_package: str | None = None
    app_label: str = ""
    mode: Literal["open_only", "open_and_guide"] = "open_only"
    message: str = ""


class CreateSessionRequest(CamelModel):
    goal: str = Field(min_length=1, max_length=500)
    scene_id: str | None = None
    app_package: str | None = None
    app_label: str = ""
    locale: str = "zh-CN"


class ObserveRequest(CamelModel):
    snapshot: ScreenSnapshot


class SessionResponse(CamelModel):
    session_id: str
    scene_id: str
    status: str = "running"
    plan: list[PlanView] = Field(default_factory=list)
    slots: dict[str, str] = Field(default_factory=dict)
    summary: str = ""


class SceneSummary(CamelModel):
    id: str
    name: str
    description: str = ""
    intent_keywords: list[str] = Field(default_factory=list)
    app_package: str = ""
    app_label: str = ""


class EndSessionResponse(CamelModel):
    session_id: str
    status: str = "ended"
