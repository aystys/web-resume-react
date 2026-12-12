import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Modal } from 'antd'
import { interviewApi } from '@/shared/services/httpClient'
import InterviewRoom from '../components/InterviewRoom'
import NotFoundPage from '@/features/error/views/NotFoundPage'

type Gate =
  | { phase: 'checking' }
  | { phase: 'pending'; sessionId: string }
  | { phase: 'decided'; resumeSessionId: string | null }

export default function InterviewPage() {
  const { job_id } = useParams<{ job_id: string }>()
  const [gate, setGate] = useState<Gate>({ phase: 'checking' })

  useEffect(() => {
    if (!job_id) return
    let cancelled = false
    setGate({ phase: 'checking' })
    // POST /interview/start 已在后端处理 session 重连检测
    interviewApi
      .interviewStart({ job_id })
      .then((res) => {
        if (cancelled) return
        // is_reconnected=true → 有未完成会话，弹窗让用户选择
        if (res.is_reconnected && res.session_id) {
          setGate({ phase: 'pending', sessionId: res.session_id })
        } else {
          setGate({ phase: 'decided', resumeSessionId: null })
        }
      })
      .catch(() => {
        // 查询失败也直接进入新面试（后端 interviewStart 会兜底删除旧未完成会话）
        if (!cancelled) setGate({ phase: 'decided', resumeSessionId: null })
      })
    return () => {
      cancelled = true
    }
  }, [job_id])

  if (!job_id) return <NotFoundPage />

  if (gate.phase === 'checking') {
    return (
      <div style={{ textAlign: 'center', padding: 48, color: '#888' }}>正在检查面试状态…</div>
    )
  }

  return (
    <>
      <Modal
        title="继续未完成的面试？"
        open={gate.phase === 'pending'}
        okText="继续面试"
        cancelText="开始新会话"
        closable={false}
        mask={{ closable: false }}
        onOk={() => {
          if (gate.phase === 'pending') {
            setGate({ phase: 'decided', resumeSessionId: gate.sessionId })
          }
        }}
        onCancel={() => setGate({ phase: 'decided', resumeSessionId: null })}
      >
        <p>检测到您之前有未完成的面试。</p>
        <p>选择「继续面试」将恢复上次进度；选择「开始新会话」将覆盖旧会话并重新开始。</p>
      </Modal>
      {gate.phase === 'decided' && (
        <InterviewRoom jobId={job_id} resumeSessionId={gate.resumeSessionId} />
      )}
    </>
  )
}