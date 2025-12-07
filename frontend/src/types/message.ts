/**
 * 訊息類型定義
 */

export interface ToolCall {
  name: string;
  args?: string;
  result?: string;
  status: 'started' | 'completed';
  timestamp: Date;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  toolCalls?: ToolCall[];
  isStreaming?: boolean;
}
