from __future__ import annotations

import asyncio
import time
import uuid
from dataclasses import dataclass, field

from app.schemas import Plan, SceneKnowledge


@dataclass
class Session:
    id: str
    goal: str
    scene: SceneKnowledge
    plan: Plan
    step_index: int = 0
    status: str = "running"
    recent_tips: list[str] = field(default_factory=list)
    snapshot_signature: str = ""
    stagnant_count: int = 0
    last_replan_at: float = 0.0
    created_at: float = field(default_factory=time.time)
    updated_at: float = field(default_factory=time.time)


class SessionStore:
    """MVP 内存会话存储。TTL 到期后惰性清理，不引入数据库。"""

    def __init__(self, ttl_minutes: int = 30) -> None:
        self.ttl_seconds = ttl_minutes * 60
        self._sessions: dict[str, Session] = {}
        self._lock = asyncio.Lock()

    def create(self, goal: str, scene: SceneKnowledge, plan: Plan) -> Session:
        session = Session(
            id=uuid.uuid4().hex,
            goal=goal,
            scene=scene,
            plan=plan,
        )
        self._sessions[session.id] = session
        return session

    async def get(self, session_id: str) -> Session | None:
        async with self._lock:
            session = self._sessions.get(session_id)
            if session is None:
                return None
            if time.time() - session.updated_at > self.ttl_seconds:
                self._sessions.pop(session_id, None)
                return None
            session.updated_at = time.time()
            return session

    async def touch(self, session: Session) -> None:
        async with self._lock:
            session.updated_at = time.time()
            self._sessions[session.id] = session

    async def delete(self, session_id: str) -> None:
        async with self._lock:
            self._sessions.pop(session_id, None)
