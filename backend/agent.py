"""
Agno Agent with DuckDuckGo and YFinance Tools
支援流式回應和工具調用事件的 AI Agent
"""

import os
from dotenv import load_dotenv

# 載入 .env 環境變數
load_dotenv()

# 確認 API Key 已載入
api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise ValueError("OPENAI_API_KEY 未設置，請檢查 .env 檔案")

from agno.agent import Agent, RunEvent
from agno.models.openai import OpenAIChat
from agno.tools.duckduckgo import DuckDuckGoTools
from agno.tools.yfinance import YFinanceTools
from agno.db.postgres import PostgresDb

# 設定 PostgreSQL 資料庫連線 (格式: postgresql+psycopg://user:password@host:port/database)
db_url = os.getenv("DATABASE_URL", "postgresql+psycopg://postgres:myyang@localhost:5433/postgres")

# 創建資料庫實例
db = PostgresDb(db_url=db_url)

# 創建 Agent，配置 DuckDuckGo 和 YFinance 工具
agent = Agent(
    name="Research Agent",
    model=OpenAIChat(id="gpt-4.1-mini"),
    # model=OpenAIChat(base_url='http://127.0.0.1:1234/v1', name="openai/gpt-oss-20b", api_key='1234'),
    tools=[
        DuckDuckGoTools(),  # 搜索工具
        YFinanceTools(),     # 股票/財務工具
    ],
    description="你是一個專業的研究助理，可以搜索網路資訊並查詢股票財務數據。",
    instructions=[
        "使用繁體中文回答問題",
        "當需要搜索網路資訊時，使用 DuckDuckGo 工具",
        "當需要查詢股票資訊時，使用 YFinance 工具",
        "回答時使用 Markdown 格式，清晰呈現資訊",
        "如果使用表格呈現數據會更清晰，請使用表格",
        "",
        "獲得工具結果後，立即整理並回覆用戶，不要再次調用工具",
        "如果工具返回的數據很多，只提取最重要的關鍵數據呈現給用戶",
    ],
    markdown=True,
    db=db,  # 使用 db 參數而非 storage
    add_history_to_context=True,
    num_history_runs=5,  # 只記最近 5 次對話
    tool_call_limit=10,  # 限制最多調用 10 次工具
)


def run_agent_stream(message: str, session_id: str = None):
    """
    運行 Agent 並產生流式回應
    
    Args:
        message: 用戶輸入的訊息
        session_id: 會話 ID（可選）
        
    Yields:
        dict: 包含事件類型和內容的字典
    """
    from datetime import datetime
    
    # 動態生成當前時間的系統提示
    current_time = datetime.now().strftime("%Y年%m月%d日 %H:%M:%S")
    current_weekday = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"][datetime.now().weekday()]
    time_context = f"現在的日期時間是：{current_time} ({current_weekday})"
    
    # 將時間信息加入用戶訊息前面作為上下文
    enhanced_message = f"[系統時間：{time_context}]\n\n用戶問題：{message}"
    
    stream = agent.run(
        input=enhanced_message,
        session_id=session_id,
        stream=True,
        stream_events=True,  # 開啟所有事件（包含工具調用）
    )
    
    for chunk in stream:
        event_data = {
            "event": chunk.event.value if hasattr(chunk.event, 'value') else str(chunk.event),
        }
        
        # 處理不同類型的事件
        if chunk.event == RunEvent.run_started:
            event_data["type"] = "run_started"
            event_data["run_id"] = str(chunk.run_id) if hasattr(chunk, 'run_id') else None
            
        elif chunk.event == RunEvent.run_content:
            event_data["type"] = "content"
            event_data["content"] = chunk.content
            
        elif chunk.event == RunEvent.tool_call_started:
            event_data["type"] = "tool_call_started"
            if hasattr(chunk, 'tool') and chunk.tool:
                event_data["tool_name"] = chunk.tool.tool_name
                event_data["tool_args"] = str(chunk.tool.tool_args) if hasattr(chunk.tool, 'tool_args') else None
            
        elif chunk.event == RunEvent.tool_call_completed:
            event_data["type"] = "tool_call_completed"
            if hasattr(chunk, 'tool') and chunk.tool:
                event_data["tool_name"] = chunk.tool.tool_name
                # 工具結果可能很長，截取前 500 字符
                result = str(chunk.tool.result) if hasattr(chunk.tool, 'result') else None
                event_data["tool_result"] = result[:500] + "..." if result and len(result) > 500 else result
                
        elif chunk.event == RunEvent.run_completed:
            event_data["type"] = "run_completed"
            
        elif chunk.event == RunEvent.run_error:
            event_data["type"] = "error"
            event_data["error"] = str(chunk.error) if hasattr(chunk, 'error') else "Unknown error"
            
        else:
            # 其他事件類型
            event_data["type"] = "other"
            
        yield event_data


if __name__ == "__main__":
    # 測試模式：直接運行 Agent
    print("=" * 50)
    print("測試 Agno Agent")
    print("=" * 50)
    
    # 測試搜索功能
    test_message = "搜索一下今天的科技新聞"
    print(f"\n用戶: {test_message}\n")
    print("Agent 回應:\n")
    
    for event in run_agent_stream(test_message):
        if event["type"] == "content":
            print(event["content"], end="", flush=True)
        elif event["type"] == "tool_call_started":
            print(f"\n🔧 正在調用工具: {event.get('tool_name', 'unknown')}")
        elif event["type"] == "tool_call_completed":
            print(f"✅ 工具調用完成: {event.get('tool_name', 'unknown')}\n")
    
    print("\n")
