import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card, Collapse, Descriptions, Rate, Spin, Statistic } from 'antd'
import { interviewApi } from '@/shared/services/httpClient'
import NotFoundPage from '@/features/error/views/NotFoundPage'

interface ReportQuestion {
  question: string
  answer: string
  score: number
  comment: string
}

interface ReportData {
  session_id?: string
  summary?: string
  total_score?: number
  dimensions?: Record<string, number>
  questions?: ReportQuestion[]
}

const DIMENSION_LABEL: Record<string, string> = {
  technical: '专业技能',
  expression: '沟通表达',
  project_depth: '项目深度',
  communication: '综合能力',
}

export default function InterviewReportPage() {
  const { session_id } = useParams<{ session_id: string }>()
  const [report, setReport] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session_id) {
      setLoading(false)
      return
    }
    setLoading(true)
    interviewApi
      .interviewGetReport({ session_id })
      .then((res) => {
        if (res.report) {
          setReport(JSON.parse(res.report) as ReportData)
        }
      })
      .finally(() => setLoading(false))
  }, [session_id])

  if (!session_id) return <NotFoundPage />
  if (loading) return <Spin style={{ display: 'block', margin: '80px auto' }} size="large" />

  if (!report) {
    return (
      <Card style={{ maxWidth: 720, margin: '24px auto' }}>
        <p>暂无面试报告，请先完成一场 AI 面试。</p>
      </Card>
    )
  }

  const dimensions = report.dimensions ?? {}
  const questions = report.questions ?? []

  return (
    <Card title="AI 面试报告" style={{ maxWidth: 860, margin: '24px auto' }}>
      <Statistic title="综合得分" value={report.total_score ?? 0} suffix="/ 100" style={{ marginBottom: 24 }} />
      <Descriptions bordered column={2} style={{ marginBottom: 24 }}>
        {Object.entries(dimensions).map(([key, value]) => (
          <Descriptions.Item key={key} label={DIMENSION_LABEL[key] ?? key}>
            <Rate disabled value={Math.max(0, Math.min(5, Math.round((value / 10) * 5)))} />（{value}/10）
          </Descriptions.Item>
        ))}
      </Descriptions>
      <Card type="inner" title="面试官总结" style={{ marginBottom: 24 }}>
        {report.summary || '无'}
      </Card>
      <Collapse
        items={questions.map((q, index) => ({
          key: String(index),
          label: `Q${index + 1}：${q.question}（得分 ${q.score}/10）`,
          children: (
            <div>
              <p>
                <b>你的回答：</b>
                {q.answer}
              </p>
              <p>
                <b>面试官点评：</b>
                {q.comment}
              </p>
            </div>
          ),
        }))}
      />
    </Card>
  )
}