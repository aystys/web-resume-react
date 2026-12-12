/**
 * AI 面试 WebSocket 客户端封装。
 * 协议：文本帧 = 信令 JSON（type + data）；二进制帧 = 音频。
 * - 客户端→服务端二进制 = 候选 16k PCM
 * - 服务端→客户端二进制 = TTS MP3 分块（以 AUDIO_EVENT 事件抛出）
 */
import { AUDIO_EVENT, WS_IN } from './protocol'

type Handler = (data: unknown) => void

export class InterviewSocket {
  private ws: WebSocket | null = null
  private sessionId: string | null = null
  private listeners = new Map<string, Set<Handler>>()
  private onStatus: ((connected: boolean) => void) | null = null

  connect(sessionId: string, resume = false, interviewerType = 'base'): void {
    this.ws?.close()
    this.sessionId = sessionId
    const scheme = location.protocol === 'http:' ? 'ws' : 'wss'
    const url =
      import.meta.env.VITE_WS_URL || `${scheme}://${location.host}/interview/ws`
    const ws = new WebSocket(url)
    this.ws = ws
    ws.binaryType = 'arraybuffer'

    ws.onopen = () => {
      this.onStatus?.(true)
      this.sendHello(resume, interviewerType)
    }
    ws.onclose = () => this.onStatus?.(false)
    ws.onerror = (e) => {
      console.error('[interview] WS 连接失败（目标地址：', url, '）', e)
      this.onStatus?.(false)
    }
    ws.onmessage = (e) => {
      if (typeof e.data === 'string') {
        try {
          const msg = JSON.parse(e.data) as { type: string; data?: unknown }
          this.emit(msg.type, msg.data)
        } catch {
          /* 忽略非法 JSON */
        }
      } else {
        this.emit(AUDIO_EVENT, e.data)
      }
    }
  }

  setStatusHandler(handler: (connected: boolean) => void): void {
    this.onStatus = handler
  }

  /** 订阅事件，返回取消订阅函数。 */
  on(type: string, handler: Handler): () => void {
    let set = this.listeners.get(type)
    if (!set) {
      set = new Set()
      this.listeners.set(type, set)
    }
    set.add(handler)
    return () => set.delete(handler)
  }

  private emit(type: string, data?: unknown): void {
    this.listeners.get(type)?.forEach((handler) => handler(data))
  }

  sendHello(resume = false, interviewerType = 'base'): void {
    this.sendText({
      type: WS_IN.HELLO,
      data: {
        session_id: this.sessionId,
        resume,
        interviewer_type: interviewerType,
      },
    })
  }

  /** 语音播放完成 → 通知后端可转 LISTENING。 */
  sendPlayEnd(): void {
    this.sendText({ type: WS_IN.PLAY_END })
  }

  /** 确认收到 done → 后端收到后可安全关闭连接。 */
  sendDoneAck(): void {
    this.sendText({ type: WS_IN.DONE_ACK })
  }

  sendAbort(): void {
    this.sendText({ type: WS_IN.ABORT })
  }

  sendBinary(data: ArrayBuffer): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(data)
    }
  }

  private sendText(msg: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg))
    }
  }

  close(): void {
    this.ws?.close()
    this.ws = null
    this.listeners.clear()
  }
}

let socketInstance: InterviewSocket | null = null

/** 获取面试 WS 单例。 */
export function getInterviewSocket(): InterviewSocket {
  if (!socketInstance) {
    socketInstance = new InterviewSocket()
  }
  return socketInstance
}

/** 销毁面试 WS 单例（离开面试页时调用）。 */
export function destroyInterviewSocket(): void {
  socketInstance?.close()
  socketInstance = null
}