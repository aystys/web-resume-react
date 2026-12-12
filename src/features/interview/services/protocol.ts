/**
 * AI 面试 WebSocket 协议常量与消息类型。
 * 协议：文本帧 = 信令 JSON（type + data）；二进制帧 = 音频。
 * - 客户端→服务端二进制 = 候选 16k PCM
 * - 服务端→客户端二进制 = TTS MP3 分块（二进制帧，以 AUDIO_EVENT 事件抛出）
 */

/** 客户端 → 服务端信令 */
export const WS_IN = {
  HELLO: 'hello',
  ABORT: 'abort',
  /** 前端播放完毕通知 */
  PLAY_END: 'play_end',
  /** 前端确认收到 done，服务端可关闭连接 */
  DONE_ACK: 'done_ack',
} as const

/** 服务端 → 客户端事件 */
export const WS_OUT = {
  HELLO_ACK: 'hello_ack',
  /** 最终字幕（role: candidate | interviewer） */
  TRANSCRIPT: 'transcript',
  /** 候选人实时转写片段 */
  PARTIAL: 'partial',
  /** ASR 确认的一段文本 */
  FINAL: 'final',
  /** TTS 本次发言全部发送完毕 */
  AUDIO_END: 'audio_end',
  DONE: 'done',
  ERROR: 'error',
} as const

/** 二进制音频帧在客户端内部的转发事件名（非协议事件）。 */
export const AUDIO_EVENT = '__audio'