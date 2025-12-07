# Agno Agent App

一個使用 **Agno Python 框架** 構建的 AI Agent 應用，具備網路搜索和股票查詢能力，搭配 **React** 前端實現流式對話介面。

![Python](https://img.shields.io/badge/Python-3.12+-blue?logo=python)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?logo=fastapi)
![Agno](https://img.shields.io/badge/Agno-2.0+-purple)

## ✨ 功能特色

- 🔍 **DuckDuckGo 搜索** - 即時網路搜索能力
- 📈 **YFinance 股票查詢** - 查詢股價、財務指標、分析師建議
- 🌊 **流式回應 (SSE)** - 即時顯示 AI 回應
- 🔧 **工具調用標示** - 醒目顯示工具使用狀態
- 💬 **繁體中文介面** - 完整的中文支援

## 📁 專案結構

```
agno-agent-app/
├── backend/                 # Python 後端
│   ├── agent.py            # Agno Agent 定義
│   ├── main.py             # FastAPI 服務
│   ├── requirements.txt    # Python 依賴
│   └── .env.example        # 環境變數範例
│
├── frontend/               # React 前端
│   ├── src/
│   │   ├── api/           # API 服務
│   │   ├── components/    # React 組件
│   │   ├── hooks/         # 自定義 Hooks
│   │   ├── types/         # TypeScript 類型
│   │   ├── App.tsx        # 主應用
│   │   └── main.tsx       # 入口文件
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## 🚀 快速開始

### 前置需求

- Python 3.12+
- Node.js 18+
- OpenAI API Key (或其他支援的 LLM API)

### 1. 設置後端

```powershell
# 進入後端目錄
cd agno-agent-app/backend

# 創建虛擬環境
python -m venv venv
.\venv\Scripts\Activate.ps1

# 安裝依賴
pip install -r requirements.txt

# 設置環境變數
# 複製 .env.example 為 .env 並填入 API Key
$env:OPENAI_API_KEY = "your-api-key-here"

# 啟動後端服務
python main.py
# 或使用 uvicorn
uvicorn main:app --reload --port 8001
```

後端服務將運行在 `http://localhost:8000`

### 2. 設置前端

```powershell
# 開啟新終端，進入前端目錄
cd agno-agent-app/frontend

# 安裝依賴
npm install

# 啟動開發服務器
npm run dev
```

前端將運行在 `http://localhost:5173`

### 3. 開始使用

1. 開啟瀏覽器訪問 `http://localhost:5173`
2. 在輸入框輸入問題，例如：
   - 「搜索最新的 AI 科技新聞」
   - 「查詢 NVDA 的股價和分析師建議」
   - 「比較 AAPL 和 MSFT 的財務指標」

## 🔧 API 端點

| 端點 | 方法 | 說明 |
|------|------|------|
| `/` | GET | API 資訊 |
| `/health` | GET | 健康檢查 |
| `/chat/stream` | POST | 流式聊天 (SSE) |
| `/chat` | POST | 非流式聊天 |

### 請求範例

```json
POST /chat/stream
{
  "message": "查詢 AAPL 股價",
  "session_id": "optional-session-id"
}
```

### SSE 事件類型

| 事件類型 | 說明 |
|---------|------|
| `content` | AI 回應內容片段 |
| `tool_call_started` | 工具開始調用 |
| `tool_call_completed` | 工具調用完成 |
| `run_completed` | 回應完成 |
| `error` | 發生錯誤 |

## 🛠️ 技術棧

### 後端
- **[Agno](https://docs.agno.com/)** - AI Agent 框架
- **[FastAPI](https://fastapi.tiangolo.com/)** - Web 框架
- **[OpenAI](https://openai.com/)** - LLM 提供者
- **[DuckDuckGo](https://duckduckgo.com/)** - 搜索工具
- **[YFinance](https://pypi.org/project/yfinance/)** - 股票數據

### 前端
- **[React 18](https://react.dev/)** - UI 框架
- **[TypeScript](https://www.typescriptlang.org/)** - 類型安全
- **[Vite](https://vitejs.dev/)** - 構建工具
- **[Tailwind CSS](https://tailwindcss.com/)** - 樣式框架
- **[Lucide React](https://lucide.dev/)** - 圖標庫

## 📖 Agno 文檔參考

- [Agno 快速開始](https://docs.agno.com/get-started/quickstart)
- [DuckDuckGo 工具](https://docs.agno.com/integrations/toolkits/search/duckduckgo)
- [YFinance 工具](https://docs.agno.com/integrations/toolkits/others/yfinance)
- [Agent 流式回應](https://docs.agno.com/basics/agents/running-agents#streaming)

## 🔄 自定義

### 更換 LLM 模型

在 `backend/agent.py` 中修改模型配置：

```python
from agno.models.anthropic import Claude

agent = Agent(
    model=Claude(id="claude-sonnet-4-5"),  # 使用 Anthropic
    # ...
)
```

### 添加更多工具

```python
from agno.tools.calculator import CalculatorTools

agent = Agent(
    tools=[
        DuckDuckGoTools(),
        YFinanceTools(),
        CalculatorTools(),  # 添加計算工具
    ],
    # ...
)
```

## 📝 License

MIT License
