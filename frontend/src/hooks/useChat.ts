import { useState, useCallback, useMemo } from 'react';
import { Message, ToolCall } from '../types/message';
import { sendStreamingChat, ChatEvent } from '../api/chat';

/**
 * 生成唯一 ID
 */
const generateId = () => Math.random().toString(36).substring(2, 15);

/**
 * 生成 Session ID (UUID 格式)
 */
const generateSessionId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

/**
 * 聊天狀態管理 Hook
 */
export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // 頁面載入時生成一個固定的 session ID
  const [sessionId, setSessionId] = useState<string>(() => generateSessionId());

  /**
   * 發送訊息
   */
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

    // 創建用戶訊息
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    // 創建 AI 訊息佔位符
    const assistantMessageId = generateId();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      toolCalls: [],
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setIsLoading(true);

    // 追蹤工具調用
    const toolCallsMap = new Map<string, ToolCall>();

    // 處理 SSE 事件
    const handleEvent = (event: ChatEvent) => {
      setMessages((prev) => {
        const newMessages = [...prev];
        const lastIndex = newMessages.length - 1;
        const lastMessage = { ...newMessages[lastIndex] };

        switch (event.type) {
          case 'content':
            // 追加內容
            lastMessage.content += event.content || '';
            break;

          case 'tool_call_started':
            if (event.tool_name) {
              const toolCall: ToolCall = {
                name: event.tool_name,
                args: event.tool_args,
                status: 'started',
                timestamp: new Date(),
              };
              toolCallsMap.set(event.tool_name, toolCall);
              lastMessage.toolCalls = Array.from(toolCallsMap.values());
            }
            break;

          case 'tool_call_completed':
            if (event.tool_name) {
              const existingTool = toolCallsMap.get(event.tool_name);
              if (existingTool) {
                existingTool.status = 'completed';
                existingTool.result = event.tool_result;
                lastMessage.toolCalls = Array.from(toolCallsMap.values());
              }
            }
            break;

          case 'run_completed':
          case 'done':
            lastMessage.isStreaming = false;
            break;

          case 'error':
            lastMessage.content += `\n\n❌ 錯誤: ${event.error}`;
            lastMessage.isStreaming = false;
            break;
        }

        newMessages[lastIndex] = lastMessage;
        return newMessages;
      });
      
      // 當流結束時設置 isLoading 為 false
      if (event.type === 'done' || event.type === 'run_completed' || event.type === 'error') {
        setIsLoading(false);
      }
    };

    try {
      // 等待整個流處理完成，使用固定的 sessionId
      await sendStreamingChat(
        content,
        sessionId,
        handleEvent
      );
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => {
        const newMessages = [...prev];
        const lastIndex = newMessages.length - 1;
        newMessages[lastIndex] = {
          ...newMessages[lastIndex],
          content: '抱歉，發生錯誤。請檢查後端服務是否正常運行。',
          isStreaming: false,
        };
        return newMessages;
      });
      setIsLoading(false);
    }
  }, [isLoading, sessionId]);

  /**
   * 停止生成
   */
  const stopGeneration = useCallback(() => {
    setIsLoading(false);
    setMessages((prev) => {
      const newMessages = [...prev];
      const lastIndex = newMessages.length - 1;
      if (newMessages[lastIndex]?.isStreaming) {
        newMessages[lastIndex] = {
          ...newMessages[lastIndex],
          isStreaming: false,
        };
      }
      return newMessages;
    });
  }, []);

  /**
   * 清除對話並生成新的 Session ID
   */
  const clearMessages = useCallback(() => {
    setMessages([]);
    // 清除對話時生成新的 session ID
    setSessionId(generateSessionId());
  }, []);

  return {
    messages,
    isLoading,
    sessionId,
    sendMessage,
    stopGeneration,
    clearMessages,
  };
}
