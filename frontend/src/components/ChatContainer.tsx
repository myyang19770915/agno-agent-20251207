import React, { useRef, useEffect } from 'react';
import { Message } from '../types/message';
import { ChatMessage } from './ChatMessage';
import { MessageSquare } from 'lucide-react';

interface ChatContainerProps {
  messages: Message[];
}

/**
 * 聊天容器組件
 * 顯示所有訊息並自動滾動到最新
 */
export const ChatContainer: React.FC<ChatContainerProps> = ({ messages }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  // 自動滾動到底部
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-6">
          <MessageSquare className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-200 mb-3">
          歡迎使用 Agno AI 助理
        </h2>
        <p className="text-center max-w-md mb-6">
          我具備網路搜索和股票財務查詢能力，可以幫助您：
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
          <ExampleCard
            icon="🔍"
            title="網路搜索"
            example="搜索最新的 AI 科技新聞"
          />
          <ExampleCard
            icon="📈"
            title="股票查詢"
            example="查詢 NVDA 的股價和分析師建議"
          />
          <ExampleCard
            icon="📰"
            title="新聞資訊"
            example="今天有什麼重要的科技新聞？"
          />
          <ExampleCard
            icon="💰"
            title="財務分析"
            example="比較 AAPL 和 MSFT 的財務指標"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

/**
 * 範例卡片組件
 */
interface ExampleCardProps {
  icon: string;
  title: string;
  example: string;
}

const ExampleCard: React.FC<ExampleCardProps> = ({ icon, title, example }) => (
  <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 hover:border-blue-500/50 transition-colors cursor-pointer">
    <div className="flex items-center gap-2 mb-2">
      <span className="text-2xl">{icon}</span>
      <span className="font-semibold text-gray-200">{title}</span>
    </div>
    <p className="text-sm text-gray-400">「{example}」</p>
  </div>
);
