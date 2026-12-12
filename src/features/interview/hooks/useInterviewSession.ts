import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { message } from 'antd'
import { interviewApi } from '@/shared/services/httpClient'
import useInterviewStore from '@/store/interviewStore'
import {
  destroyInterviewSocket,
  getInterviewSocket,
} from '../services/interviewSocket'
import { closeSharedAudioContext } from '../services/audioContext'
import { WS_OUT } from '../services/protocol'
import { useMicrophone } from './useMicrophone'
import { useSpeaker } from './useSpeaker'

/**
 * 面试会话生命周期 hook。
 *
 * 核心设计：
 * - 麦克风从 hello_ack 后全程常开（配合浏览器 AEC 回声消除）
 * - transcript 事件同时覆盖 candidate 和 interviewer
 * - done 后先回 done_ack 给服务端，再展示报告并关闭连接
 *
 * @param jobId          职位 id
 * @param resumeSessionId 非 null 时表示「继续」上次未完成会话
 */
export function useInterviewSession(jobId: string, resumeSessionId: string | null) {
  const navigate = useNavigate()
  const socket = getInterviewSocket()
  const mic = useMicrophone(socket)
  const speaker = useSpeaker(socket)
  const sessionIdRef = useRef('')
  const startedRef = useRef(false)

  const [started, setStarted] = useState(false)
  const [ended, setEnded] = useState(false)
  const connected = useInterviewStore((s) => s.connected)
  const transcripts = useInterviewStore((s) => s.transcripts)
  const livePartial = useInterviewStore((s) => s.livePartial)

  // 麦克风从 hello_ack 后全程常开（配合浏览器 AEC 回声消除），
  // 仅面试结束(done)或主动结束(end/abort)时停止。
  useEffect(() => {
    useInterviewStore.getState().reset()
  }, [])

  useEffect(() => {
    socket.setStatusHandler(useInterviewStore.getState().setConnected)
    return () => socket.setStatusHandler(() => undefined)
  }, [socket])

  /** 新建会话并连接 WS（resume=false）。interviewer_type 默认 base。 */
  const start = useCallback(async (interviewerType = 'base') => {
    setStarted(true)
    try {
      const res = await interviewApi.interviewStart({ job_id: jobId })
      sessionIdRef.current = res.session_id
      socket.connect(res.session_id, false, interviewerType)
    } catch {
      setStarted(false)
      message.error('创建面试会话失败')
    }
  }, [jobId, socket])

  /** 重连上次未完成会话（resume=true）。 */
  const resume = useCallback(
    (sessionId: string) => {
      sessionIdRef.current = sessionId
      setStarted(true)
      socket.connect(sessionId, true)
    },
    [socket],
  )

  useEffect(() => {
    const offs = [
      socket.on(WS_OUT.HELLO_ACK, () => {
        mic.start()
      }),
      socket.on(WS_OUT.TRANSCRIPT, (data) => {
        const d = data as { role?: string; text?: string }
        if (d.role && d.text) {
          useInterviewStore
            .getState()
            .addTranscript(d.role === 'candidate' ? 'candidate' : 'interviewer', d.text)
        }
      }),
      socket.on(WS_OUT.PARTIAL, (data) => {
        const d = data as { text?: string }
        if (d.text) useInterviewStore.getState().setLivePartial(d.text)
      }),
      socket.on(WS_OUT.FINAL, (data) => {
        const d = data as { text?: string; role?: string }
        // 只累积候选人的 final（面试官 final 无意义）
        if (d.text && d.role !== 'interviewer') {
          useInterviewStore.getState().addFinal(d.text)
        }
      }),
      socket.on(WS_OUT.DONE, (data) => {
        const d = data as { session_id?: string; total_score?: number; summary?: string }
        useInterviewStore.getState().setReport({
          totalScore: d.total_score ?? 0,
          summary: d.summary ?? '',
        })
        mic.stop()
        speaker.stop()
        closeSharedAudioContext()
        socket.sendDoneAck()
        message.success('面试结束，正在生成报告…')
        const sid = d.session_id || sessionIdRef.current
        window.setTimeout(() => {
          destroyInterviewSocket()
          navigate(`/interview/report/${sid}`)
        }, 1500)
      }),
      socket.on(WS_OUT.ERROR, (data) => {
        const d = data as { code?: string; message?: string }
        message.error(d.message || '面试服务异常')
      }),
    ]
    return () => offs.forEach((off) => off())
  }, [socket, mic, speaker, navigate])

  // 根据进入方式自动 start 或 resume（仅触发一次）
  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    if (resumeSessionId) {
      void resume(resumeSessionId)
    } else {
      void start()
    }
  }, [resumeSessionId, resume, start])

  const end = useCallback(() => {
    socket.sendAbort()
    mic.stop()
    speaker.stop()
    closeSharedAudioContext()
    destroyInterviewSocket()
    setEnded(true)
  }, [socket, mic, speaker])

  return {
    started,
    ended,
    connected,
    transcripts,
    livePartial,
    start,
    resume,
    end,
    micActive: mic.active,
    micError: mic.error,
    speaking: speaker.playing,
    toggleMic: () => (mic.active ? mic.stop() : mic.start()),
  }
}