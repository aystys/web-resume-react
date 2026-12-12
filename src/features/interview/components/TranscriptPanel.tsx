import { useEffect, useRef } from 'react'
import type { TranscriptItem } from '@/store/interviewStore'

interface TranscriptPanelProps {
  transcripts: TranscriptItem[]
  /** 候选正在说话的实时字幕（partial 就地更新，transcript 提交后清空）。 */
  livePartial?: string
  /** 当前 turn 内累积的 ASR final 确认文本（同一次发言中多条 final 累加）。 */
  candidateConfirmed?: string
  /** 会话是否已启动（新建或继续）。 */
  started: boolean
  /** WS 是否已连接。 */
  connected: boolean
}

export default function TranscriptPanel({
  transcripts,
  livePartial,
  candidateConfirmed,
  started,
  connected,
}: TranscriptPanelProps) {
  const endRef = useRef<HTMLDivElement>(null)
  // 记录用户是否位于页面底部附近，仅在此情况下才自动跟随滚动到底。
  // 避免内容很多时把整个页面强制拉到最底部、导致上方内容看不到。
  const nearBottomRef = useRef(true)

  // 监听页面滚动，持续更新「是否接近底部」。放在自动滚动 effect 之前先声明，
  // 使其在首次挂载时先完成对 nearBottomRef 的初始化。
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const distance = doc.scrollHeight - window.scrollY - window.innerHeight
      nearBottomRef.current = distance < 120
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!nearBottomRef.current) return // 用户已向上翻看历史，不打断
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcripts.length, livePartial, candidateConfirmed])

  const emptyText = !started
    ? '面试尚未开始'
    : connected
      ? '面试进行中，等待面试官开场…'
      : '正在连接面试服务…'

  // 候选当前发言的显示文本：累积 final + 最新 partial（同 test_UI.html 的 candidateConfirmed + candidatePartial）
  const pendingText = (candidateConfirmed || '') + (livePartial || '')
  const showPending = !!pendingText

  return (
    <div className="interview-transcript">
      {transcripts.length === 0 && !showPending && (
        <div className="interview-transcript-empty">{emptyText}</div>
      )}
      {transcripts.map((item) => (
        <div
          key={item.id}
          className={`interview-bubble ${item.role === 'interviewer' ? 'left' : 'right'}`}
        >
          <div className="interview-bubble-role">
            {item.role === 'interviewer' ? '面试官' : '我'}
          </div>
          <div className="interview-bubble-text">{item.text}</div>
        </div>
      ))}
      {showPending && (
        <div className={`interview-bubble right${livePartial ? ' pending' : ''}`}>
          <div className="interview-bubble-role">我</div>
          <div className="interview-bubble-text">
            {pendingText}{livePartial ? '…' : ''}
          </div>
        </div>
      )}
      <div ref={endRef} />
    </div>
  )
}