import { useState } from 'react'
import { Tag } from 'antd'
import { jobApi } from '@/shared/services/httpClient'
import './JobInfo.css'

interface JobInfoProps {
  jobId: string
  totalApply: number
  isStopped: boolean
}

const JobInfo = ({ jobId, totalApply, isStopped }: JobInfoProps) => {
  const [stopped, setStopped] = useState(isStopped)

  const handleApplyClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    window.open('/resume/list?jobId=' + jobId, '_blank')
  }

  const handleStatusClick = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const res = await jobApi.jobChangeStatus({ JobId: jobId })
      setStopped(res.IsStopped)
    } catch (error) {
      console.error('状态点击事件处理失败:', error)
    }
  }

  return (
    <div className="extra-group">
      <Tag
        className="job-apply"
        onClick={handleApplyClick}
        style={{
          cursor: 'pointer',
          borderRadius: 12,
          color: '#fff',
          backgroundColor: '#409eff',
          border: 'none',
          lineHeight: '24px',
          padding: '0 12px',
          fontSize: 14,
        }}
      >
        投递 <span className="apply-count">{totalApply}</span>
      </Tag>
      <Tag
        className="job-status"
        onClick={handleStatusClick}
        style={{
          cursor: 'pointer',
          borderRadius: 12,
          marginRight: 30,
          color: '#fff',
          backgroundColor: stopped ? '#ff4d4f' : '#52c41a',
          border: 'none',
          lineHeight: '24px',
          padding: '0 12px',
          fontSize: 14,
        }}
      >
        {stopped ? '已停止' : '发布中'}
      </Tag>
    </div>
  )
}

export default JobInfo