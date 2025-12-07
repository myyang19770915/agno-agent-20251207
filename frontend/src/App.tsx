import { useChat } from './hooks/useChat';
import { ChatContainer } from './components/ChatContainer';
import { ChatInput } from './components/ChatInput';
import { Bot, Trash2, Github } from 'lucide-react';

/**
 * 主應用組件
 */
function App() {
  const { messages, isLoading, sendMessage, clearMessages } = useChat();

  return (
    <div className="flex flex-col h-screen bg-gray-900">
      {/* 頂部導航欄 */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-700 bg-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Agno AI 助理</h1>
            <p className="text-xs text-gray-400">
              支援網路搜索 & 股票查詢
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* 清除對話按鈕 */}
          {messages.length > 0 && (
            <button
              onClick={clearMessages}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              清除對話
            </button>
          )}

          {/* GitHub 連結 */}
          <a
            href="https://docs.agno.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Github className="w-4 h-4" />
            Agno Docs
          </a>
        </div>
      </header>

      {/* 工具狀態指示 */}
      <div className="flex items-center justify-center gap-4 py-2 bg-gray-800/50 border-b border-gray-700/50">
        <ToolBadge icon="🔍" label="DuckDuckGo 搜索" color="green" />
        <ToolBadge icon="📈" label="YFinance 股票" color="yellow" />
      </div>

      {/* 聊天區域 */}
      <ChatContainer messages={messages} />

      {/* 輸入區域 */}
      <ChatInput
        onSend={sendMessage}
        disabled={isLoading}
        placeholder="輸入問題... 例如：查詢 AAPL 股價 或 搜索最新科技新聞"
      />
    </div>
  );
}

/**
 * 工具標籤組件
 */
interface ToolBadgeProps {
  icon: string;
  label: string;
  color: 'green' | 'yellow' | 'blue';
}

function ToolBadge({ icon, label, color }: ToolBadgeProps) {
  const colorClasses = {
    green: 'bg-green-900/30 text-green-400 border-green-700/50',
    yellow: 'bg-yellow-900/30 text-yellow-400 border-yellow-700/50',
    blue: 'bg-blue-900/30 text-blue-400 border-blue-700/50',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${colorClasses[color]}`}
    >
      <span>{icon}</span>
      {label}
    </span>
  );
}

export default App;
