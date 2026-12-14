# MobilSmartAI Server

FastAPI 后端：代理 MiMo 大模型、生成任务方案、结合手机界面节点树返回指引提示。

## 启动

```powershell
pip install -r requirements.txt
copy .env.example .env
# 编辑 .env，填入 LLM_BASE_URL / LLM_API_KEY / LLM_MODEL
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## 主要接口

- `GET /health` 健康检查
- `GET /api/v1/scenes` 场景列表（远程下发预留）
- `POST /api/v1/sessions` 创建会话，LLM 生成任务方案
- `POST /api/v1/sessions/{session_id}/observe` 上报当前界面快照，返回下一步指引
- `POST /api/v1/sessions/{session_id}/end` 结束会话

接口契约见 `app/schemas.py`。
