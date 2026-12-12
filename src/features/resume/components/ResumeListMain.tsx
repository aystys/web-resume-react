import { useState, useEffect, useMemo } from 'react'
import { message, Skeleton, Empty, Avatar, Button } from 'antd'
import { useSearchParams } from 'react-router-dom'
import ResumeMain from './ResumeMain'
import { jobApi } from '@/shared/services/httpClient'
import type { DtoResumeChangeReq } from '@/shared/services/gen/data-contracts'
import './ResumeListMain.css'

const ResumeListMain = () => {
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [listData, setListData] = useState<DtoResumeChangeReq[]>([])
  const [total, setTotal] = useState(0)
  const [currentIndex, setCurrentIndex] = useState(0)

  const jobId = searchParams.get('jobId') || ''
  const currentResume = useMemo(() => listData[currentIndex] || {} as DtoResumeChangeReq, [listData, currentIndex])

  useEffect(() => {
    const fetchList = async () => {
      if (!jobId) {
        message.warning('缺少职位ID')
        return
      }
      setLoading(true)
      try {
        const res = await jobApi.jobGetApplyResumeList({
          JobId: jobId,
          PageNum: 1,
          PageSize: 10,
          ReturnCount: true,
        })
        setTotal(res.TotalCount)
        const parsed = ((res.ResumeList as Array<{ ResumeData: string }>) || []).map((item) => {
          try {
            return JSON.parse(item.ResumeData)
          } catch {
            return {} as DtoResumeChangeReq
          }
        })
        setListData(parsed)
        setCurrentIndex(0)
      } catch (error) {
        message.error('加载投递列表失败')
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchList()
  }, [jobId])

  if (loading) {
    return (
      <div className="resume-list-main">
        <div className="loading-container">
          <Skeleton active paragraph={{ rows: 6 }} />
        </div>
      </div>
    )
  }

  if (!listData.length) {
    return (
      <div className="resume-list-main">
        <div className="empty-container">
          <Empty description="暂无投递简历" />
        </div>
      </div>
    )
  }

  return (
    <div className="resume-list-main">
      <div className="list-content">
        <div className="list-sidebar">
          {listData.map((item, index) => (
            <div
              key={index}
              className={`list-item ${currentIndex === index ? 'active' : ''}`}
              onClick={() => setCurrentIndex(index)}
            >
              <div className="item-avatar">
                <Avatar size={36}>{item.name?.charAt(0)}</Avatar>
              </div>
              <div className="item-info">
                <div className="item-name">{item.name}</div>
                <div className="item-title">{item.education?.[0]?.school || ''}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="detail-panel">
          <div className="detail-header">
            <span>简历预览（共 {total} 份）</span>
            <div className="pagination">
              <Button disabled={currentIndex === 0} size="small" onClick={() => setCurrentIndex((prev) => prev - 1)}>
                上一个
              </Button>
              <span className="page-info">{currentIndex + 1} / {listData.length}</span>
              <Button disabled={currentIndex === listData.length - 1} size="small" onClick={() => setCurrentIndex((prev) => prev + 1)}>
                下一个
              </Button>
            </div>
          </div>
          <div className="detail-body">
            <ResumeMain mode="other_view" resumeData={currentResume} onResumeDataChange={() => {}} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResumeListMain