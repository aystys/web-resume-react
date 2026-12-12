import { useCallback, useRef, useState } from 'react'
import type { InterviewSocket } from '../services/interviewSocket'
import { getSharedAudioContext } from '../services/audioContext'

/**
 * 麦克风采集：getUserMedia → 共享 AudioContext → AudioWorklet(16k PCM) → WebSocket 二进制帧。
 *
 * 使用共享 AudioContext（见 audioContext.ts），让浏览器内置 AEC 能拿到
 * 扬声器的播放参考信号，从而提升回声消除效果。
 */
export function useMicrophone(socket: InterviewSocket | null) {
  const [active, setActive] = useState(false)
  const [error, setError] = useState<string>('')
  const streamRef = useRef<MediaStream | null>(null)
  const nodeRef = useRef<AudioWorkletNode | null>(null)

  const start = useCallback(async () => {
    if (!socket) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      const ctx = getSharedAudioContext()
      await ctx.audioWorklet.addModule('/worklets/pcm16k-worklet.js')
      const node = new AudioWorkletNode(ctx, 'pcm16k-processor')
      ctx.createMediaStreamSource(stream).connect(node)
      node.port.onmessage = (e) => socket.sendBinary(e.data as ArrayBuffer)
      streamRef.current = stream
      nodeRef.current = node
      setError('')
      setActive(true)
    } catch (error) {
      setError('无法访问麦克风，请检查浏览器权限')
      console.log('无法访问麦克风，请检查浏览器权限', error)
      setActive(false)
    }
  }, [socket])

  const stop = useCallback(() => {
    nodeRef.current?.disconnect()
    nodeRef.current = null
    // 不关闭共享 AudioContext（由面试会话生命周期管理）
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setActive(false)
  }, [])

  return { active, error, start, stop }
}