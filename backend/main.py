"""
FastAPI 後端服務
提供 SSE 流式 API 端點供前端調用
"""

import json
import uuid
from typing import AsyncGenerator
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from agent import run_agent_stream

app = FastAPI(
    title="Agno Agent API",
    description="具備 DuckDuckGo 搜索和 YFinance 股票查詢工具的 AI Agent API",
    version="1.0.0"
)

# 配置 CORS，允許前端跨域請求
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    """聊天請求模型"""
    message: str
    session_id: str | None = None


class ChatResponse(BaseModel):
    """非流式聊天回應模型"""
    response: str
    session_id: str


async def generate_sse_stream(message: str, session_id: str) -> AsyncGenerator[str, None]:
    """
    生成 SSE 格式的流式回應
    
    Args:
        message: 用戶訊息
        session_id: 會話 ID
        
    Yields:
        SSE 格式的事件字串
    """
    try:
        for event in run_agent_stream(message, session_id):
            # 將事件轉換為 SSE 格式
            event_json = json.dumps(event, ensure_ascii=False)
            yield f"data: {event_json}\n\n"
            
    except Exception as e:
        error_event = json.dumps({
            "type": "error",
            "event": "error",
            "error": str(e)
        }, ensure_ascii=False)
        yield f"data: {error_event}\n\n"
    
    # 發送結束事件
    yield f"data: {json.dumps({'type': 'done', 'event': 'done'})}\n\n"


@app.get("/")
async def root():
    """API 根端點"""
    return {
        "message": "Agno Agent API",
        "version": "1.0.0",
        "endpoints": {
            "/chat/stream": "POST - 流式聊天 (SSE)",
            "/chat": "POST - 非流式聊天",
            "/health": "GET - 健康檢查"
        }
    }


@app.get("/health")
async def health_check():
    """健康檢查端點"""
    return {"status": "healthy"}


@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    """
    流式聊天端點 (SSE)
    
    接收用戶訊息，返回 Server-Sent Events 格式的流式回應。
    包含文字內容和工具調用事件。
    """
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="訊息不能為空")
    
    session_id = request.session_id or str(uuid.uuid4())
    
    return StreamingResponse(
        generate_sse_stream(request.message, session_id),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Session-ID": session_id,
        }
    )


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    非流式聊天端點
    
    接收用戶訊息，等待完整回應後返回。
    """
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="訊息不能為空")
    
    session_id = request.session_id or str(uuid.uuid4())
    
    # 收集所有內容
    full_response = ""
    for event in run_agent_stream(request.message, session_id):
        if event["type"] == "content":
            full_response += event.get("content", "")
    
    return ChatResponse(response=full_response, session_id=session_id)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
