import { useEffect, useState } from 'react'
import { Button, Card, Space, Tag } from 'antd'
import { AudioOutlined, AudioMutedOutlined, PlayCircleOutlined } from '@ant-design/icons'
import { jobApi } from '@/shared/services/httpClient'
import useInterviewStore from '@/store/interviewStore'
import { useInterviewSession } from '../hooks/useInterviewSession'
import StatusBar from './StatusBar'
import TranscriptPanel from './TranscriptPanel'
import '../interview.css'

interface InterviewRoomProps {
  jobId: string
  /** 非 null 表示「继续」上次未完成会话；null 表示新建会话（进入即自动开始）。 */
  resumeSessionId: string | null
}

export default function InterviewRoom({ jobId, resumeSessionId }: InterviewRoomProps) {
  const {
    started,
    ended,
    connected,
    transcripts,
    livePartial,
    start,
    end,
    micActive,
    speaking,
    toggleMic,
  } = useInterviewSession(jobId, resumeSessionId)
  const [jobTitle, setJobTitle] = useState('')

  // 从 store 直接读取 candidateConfirmed，无需 hook 透传
  const candidateConfirmed = useInterviewStore((s) => s.candidateConfirmed)

  useEffect(() => {
    jobApi
      .jobOpen({ JobId: jobId })
      .then((res) => setJobTitle(res.JobBase?.JobTitle || ''))
      .catch(() => undefined)
  }, [jobId])

  return (
    <Card title={jobTitle || 'AI 语音面试'} style={{ maxWidth: 860, margin: '24px auto' }}>
      <StatusBar
        connected={connected}
        micActive={micActive}
        speaking={speaking}
      />
      <TranscriptPanel
        transcripts={transcripts}
        livePartial={livePartial}
        candidateConfirmed={candidateConfirmed}
        started={started}
        connected={connected}
      />
      <div className="interview-controls">
        {!started ? (
          <Button type="primary" icon={<PlayCircleOutlined />} onClick={() => start()} size="large">
            开始面试
          </Button>
        ) : (
          <Space wrap>
            <Button
              icon={micActive ? <AudioMutedOutlined /> : <AudioOutlined />}
              onClick={toggleMic}
              danger={micActive}
              disabled={ended}
            >
              {micActive ? '关闭麦克风' : '开启麦克风'}
            </Button>
            <Button danger onClick={end} disabled={ended}>
              {ended ? '面试已结束' : '结束面试'}
            </Button>
          </Space>
        )}
        {connected && !ended && <Tag color="blue">面试进行中</Tag>}
      </div>
    </Card>
  )
}