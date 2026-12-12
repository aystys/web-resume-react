import { useCallback, useEffect, useRef, useState } from 'react'
import type { InterviewSocket } from '../services/interviewSocket'
import { getSharedAudioContext } from '../services/audioContext'
import { AUDIO_EVENT, WS_OUT } from '../services/protocol'

/**
 * TTS 播放。
 *
 * 工作方式：
 * 1. 收到二进制 WAV/MP3 分块，持续积累到 _pendingChunks
 * 2. 收到 S→C audio_end 时，将积累的音频解码后播放
 * 3. 播完后发送 C→S audio_end，通知后端转 LISTENING
 *
 * 使用共享 AudioContext（见 audioContext.ts），与麦克风共用同一个
 * AudioContext，让浏览器内置 AEC 能获取播放参考信号，提升回声消除效果。
 */
export function useSpeaker(socket: InterviewSocket | null) {
  const [playing, setPlaying] = useState(false)
  const srcRef = useRef<AudioBufferSourceNode | null>(null)
  const queueRef = useRef<AudioBuffer[]>([])         // 播放队列
  const playingRef = useRef(false)
  const audioEndRef = useRef(false)                   // audio_end 已收到

  const ensureCtx = useCallback(() => {
    return getSharedAudioContext()
  }, [])

  /** 发送播放完毕通知。 */
  const sendAck = useCallback(() => {
    if (!socket) return
    socket.sendPlayEnd()
  }, [socket])

  /**
   * 是否还有音频在路上：解码未完成 / 队列非空 / 正在播放。
   *
   * decodeAudioData 是异步回调，若 audio_end 在解码完成前到达，
   * 只看 queueRef 会误判为"已播完"。
   */
  const decodingRef = useRef(0)
  /** 本轮 utterance 的 play_end 是否尚未发送。 */
  const ackPendingRef = useRef(false)

  const sendAckIfDrained = useCallback(() => {
    if (!ackPendingRef.current) return
    if (playingRef.current || queueRef.current.length > 0 || decodingRef.current > 0) return
    ackPendingRef.current = false
    sendAck()
  }, [sendAck])

  const playNextRef = useRef<() => void>(() => undefined)
  const sendAckIfDrainedRef = useRef<() => void>(() => undefined)

  const playNext = useCallback(() => {
    if (playingRef.current) return
    const buffer = queueRef.current.shift()
    if (!buffer) {
      playingRef.current = false
      setPlaying(false)
      // 队列已空：若 audio_end 早于最后一个 chunk 播完到达，这里补发 play_end
      sendAckIfDrained()
      return
    }
    const ctx = ensureCtx()
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    srcRef.current = source
    playingRef.current = true
    setPlaying(true)
    source.onended = () => {
      source.disconnect()
      if (srcRef.current === source) srcRef.current = null
      playingRef.current = false
      setPlaying(false)
      // 仅当 audio_end 已收到且队列/解码都排空，才发 play_end
      sendAckIfDrained()
      playNextRef.current()
    }
    source.start()
  }, [ensureCtx, sendAckIfDrained])

  useEffect(() => {
    playNextRef.current = playNext
    sendAckIfDrainedRef.current = sendAckIfDrained
  }, [playNext, sendAckIfDrained])

  const stop = useCallback(() => {
    audioEndRef.current = false
    ackPendingRef.current = false
    queueRef.current = []
    if (srcRef.current) {
      try {
        srcRef.current.stop()
        srcRef.current.disconnect()
      } catch { /* 已停止 */ }
      srcRef.current = null
    }
    playingRef.current = false
    setPlaying(false)
  }, [])

  useEffect(() => {
    if (!socket) return undefined

    // 二进制 WAV/MP3 → 新 utterance 开始，重置 audio_end 标志 + 立即解码入队
    const offAudio = socket.on(AUDIO_EVENT, (data) => {
      if (!(data instanceof ArrayBuffer) || data.byteLength === 0) return
      audioEndRef.current = false  // 新发言开始，上一轮的 audio_end 标记作废
      ackPendingRef.current = false // 上一轮尚未 ack 的（异常情况）作废，避免重复 ack
      const ctx = ensureCtx()
      decodingRef.current += 1
      ctx.decodeAudioData(
        data,
        (audio) => {
          decodingRef.current -= 1
          queueRef.current.push(audio)
          playNextRef.current()
        },
        () => {
          decodingRef.current -= 1
          sendAckIfDrainedRef.current()
        },
      )
    })

    // audio_end → 标记数据收完，触发播放
    const offAudioEnd = socket.on(WS_OUT.AUDIO_END, () => {
      audioEndRef.current = true
      ackPendingRef.current = true
      playNextRef.current()
      // 若此刻已无音频在播/待播（TTS 无输出、最后一个 chunk 先播完），立即补发 play_end，
      // 否则服务端只能空等 ACK_TIMEOUT_S 才继续下一句。
      sendAckIfDrainedRef.current()
    })

    return () => {
      offAudio()
      offAudioEnd()
    }
  }, [socket, ensureCtx, stop])

  return { playing, stop }
}