import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '../types/message';
import { User, Bot, Wrench, CheckCircle, Loader2, ExternalLink } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

/**
 * 聊天訊息組件
 * 顯示用戶或 AI 的訊息，包含工具調用標示
 */
export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex gap-4 p-4 ${
        isUser ? 'bg-gray-800/50' : 'bg-gray-900/50'
      }`}
    >
      {/* 頭像 */}
      <div
        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
          isUser
            ? 'bg-blue-600'
            : 'bg-gradient-to-br from-purple-500 to-pink-500'
        }`}
      >
        {isUser ? (
          <User className="w-5 h-5 text-white" />
        ) : (
          <Bot className="w-5 h-5 text-white" />
        )}
      </div>

      {/* 訊息內容 */}
      <div className="flex-1 min-w-0 overflow-x-auto">
        {/* 角色標籤 */}
        <div className="flex items-center gap-2 mb-2">
          <span className="font-semibold text-sm text-gray-300">
            {isUser ? '您' : 'AI 助理'}
          </span>
          <span className="text-xs text-gray-500">
            {message.timestamp.toLocaleTimeString('zh-TW')}
          </span>
          {message.isStreaming && (
            <span className="flex items-center gap-1 text-xs text-blue-400">
              <Loader2 className="w-3 h-3 animate-spin" />
              回應中...
            </span>
          )}
        </div>

        {/* 工具調用顯示 */}
        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="mb-3 space-y-2">
            {message.toolCalls.map((tool, index) => (
              <ToolCallBadge key={index} tool={tool} />
            ))}
          </div>
        )}

        {/* 訊息文字 */}
        <div className="markdown-content text-gray-100 break-words">
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // 自定義表格渲染
                table: ({ children }) => (
                  <div className="overflow-x-auto my-4 rounded-lg border border-gray-600">
                    <table className="min-w-full divide-y divide-gray-600">
                      {children}
                    </table>
                  </div>
                ),
                thead: ({ children }) => (
                  <thead className="bg-gray-700">{children}</thead>
                ),
                tbody: ({ children }) => (
                  <tbody className="divide-y divide-gray-700 bg-gray-800/50">
                    {children}
                  </tbody>
                ),
                tr: ({ children }) => (
                  <tr className="hover:bg-gray-700/50 transition-colors">
                    {children}
                  </tr>
                ),
                th: ({ children }) => (
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-200 uppercase tracking-wider whitespace-nowrap">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">
                    {children}
                  </td>
                ),
                // 自定義圖片渲染
                img: ({ src, alt }) => (
                  <div className="my-4">
                    <a href={src} target="_blank" rel="noopener noreferrer" className="block">
                      <img
                        src={src}
                        alt={alt || '圖片'}
                        className="max-w-full h-auto rounded-lg border border-gray-600 hover:border-blue-500 transition-colors cursor-pointer"
                        style={{ maxHeight: '400px' }}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          target.parentElement!.innerHTML = `
                            <div class="flex items-center gap-2 p-3 bg-gray-700 rounded-lg text-gray-400">
                              <span>🖼️ 圖片無法載入</span>
                              <a href="${src}" target="_blank" class="text-blue-400 hover:underline flex items-center gap-1">
                                開啟連結 <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>
                              </a>
                            </div>
                          `;
                        }}
                      />
                    </a>
                    {alt && <p className="text-xs text-gray-500 mt-1 text-center">{alt}</p>}
                  </div>
                ),
                // 自定義連結渲染
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 underline inline-flex items-center gap-1"
                  >
                    {children}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ),
                // 自定義程式碼區塊
                code: ({ className, children, ...props }) => {
                  const isInline = !className;
                  if (isInline) {
                    return (
                      <code className="bg-gray-700 px-1.5 py-0.5 rounded text-sm font-mono text-pink-400" {...props}>
                        {children}
                      </code>
                    );
                  }
                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * 工具調用標示組件
 */
interface ToolCallBadgeProps {
  tool: {
    name: string;
    args?: string;
    result?: string;
    status: 'started' | 'completed';
  };
}

const ToolCallBadge: React.FC<ToolCallBadgeProps> = ({ tool }) => {
  const isCompleted = tool.status === 'completed';

  // 根據工具名稱決定顯示的標籤和顏色
  const getToolInfo = (name: string) => {
    if (name.includes('duckduckgo') || name.includes('search')) {
      return {
        label: '🔍 網路搜索',
        bgColor: 'bg-green-900/50',
        borderColor: 'border-green-500',
        textColor: 'text-green-400',
      };
    }
    if (name.includes('yfinance') || name.includes('stock') || name.includes('finance')) {
      return {
        label: '📈 股票查詢',
        bgColor: 'bg-yellow-900/50',
        borderColor: 'border-yellow-500',
        textColor: 'text-yellow-400',
      };
    }
    return {
      label: '🔧 工具',
      bgColor: 'bg-blue-900/50',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-400',
    };
  };

  const toolInfo = getToolInfo(tool.name);

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${toolInfo.bgColor} ${toolInfo.borderColor}`}
    >
      {/* 狀態圖標 */}
      {isCompleted ? (
        <CheckCircle className={`w-4 h-4 ${toolInfo.textColor}`} />
      ) : (
        <Loader2 className={`w-4 h-4 ${toolInfo.textColor} animate-spin`} />
      )}

      {/* 工具標籤 */}
      <span className={`font-bold text-sm ${toolInfo.textColor}`}>
        {toolInfo.label}
      </span>

      {/* 工具名稱 */}
      <span className="text-xs text-gray-400 font-mono">{tool.name}</span>

      {/* 狀態文字 */}
      <span
        className={`text-xs px-2 py-0.5 rounded-full ${
          isCompleted
            ? 'bg-green-800 text-green-300'
            : 'bg-orange-800 text-orange-300'
        }`}
      >
        {isCompleted ? '✓ 完成' : '執行中...'}
      </span>
    </div>
  );
};

/**
 * 工具圖標組件（備用）
 */
export const ToolIcon: React.FC<{ className?: string }> = ({ className }) => (
  <Wrench className={className} />
);
