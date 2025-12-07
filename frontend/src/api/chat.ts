/**
 * 聊天 API 服務
 * 處理與後端的 SSE 流式通訊
 */

const API_BASE_URL = 'http://localhost:8001';

export interface ChatEvent {
  type: string;
  event: string;
  content?: string;
  tool_name?: string;
  tool_args?: string;
  tool_result?: string;
  error?: string;
  run_id?: string;
}

export type EventCallback = (event: ChatEvent) => void;

/**
 * 發送流式聊天請求
 * 
 * @param message 用戶訊息
 * @param sessionId 會話 ID（可選）
 * @param onEvent 事件回調函數
 * @returns Promise that resolves when stream is complete
 */
export async function sendStreamingChat(
  message: string,
  sessionId: string | null,
  onEvent: EventCallback
): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        session_id: sessionId,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No reader available');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    // 持續讀取流直到完成
    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        // 流結束，發送完成事件
        onEvent({ type: 'done', event: 'done' });
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      
      // 處理 SSE 格式的數據
      const lines = buffer.split('\n\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6);
          try {
            const event: ChatEvent = JSON.parse(jsonStr);
            onEvent(event);
            
            // 如果收到結束事件，停止處理
            if (event.type === 'done') {
              return;
            }
          } catch (e) {
            console.error('Failed to parse event:', jsonStr, e);
          }
        }
      }
    }
  } catch (error) {
    console.error('Stream error:', error);
    onEvent({
      type: 'error',
      event: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * 檢查 API 健康狀態
 */
export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
