import { Pagination, Empty } from 'antd'
import type { DtoJobMutiData } from '@/shared/services/gen/data-contracts'
import JobInfo from './JobInfo'
import './JobPageList.css'

interface JobPageListProps {
  jobDataList: DtoJobMutiData[]
  showExtra: boolean
  currentPage: number
  pageSize: number
  total: number
  onPageChange?: (page: number) => void
}

const JobPageList = ({ jobDataList, showExtra, currentPage, pageSize, total, onPageChange }: JobPageListProps) => {
  const handleItemClick = (jobId: string) => {
    window.open(`/job/${jobId}/detail`, '_blank')
  }

  if (!jobDataList.length) {
    return (
      <div className="job-pages-wrapper">
        <Empty description="暂无职位数据" className="empty-state" />
      </div>
    )
  }

  return (
    <div className="job-pages-wrapper">
      <div className="job-page-container">
        {jobDataList.map((item) => (
          <article
            key={item.JobBase.JobId}
            className="job-item"
            onClick={() => handleItemClick(item.JobBase.JobId)}
          >
            <h3 className="job-title">{item.JobBase.JobTitle}</h3>
            <div className="job-meta">
              <span className="job-city">{item.JobBase.JobCity}</span>
              <span className="divider">|</span>
              <span className="job-part1">{item.JobBase.JobPart1}</span>
              <span className="divider-dash">-</span>
              <span className="job-part2">{item.JobBase.JobPart2}</span>
              <span className="divider">|</span>
              <span className="job-id">职位ID：{item.JobBase.JobId}</span>
              <span className="divider">|</span>
              <time className="job-time" dateTime={item.JobBase.JobCreateTime}>
                {item.JobBase.JobCreateTime?.slice(0, 10)}
              </time>
              {showExtra && item.JobInfo && (
                <JobInfo
                  jobId={item.JobBase.JobId}
                  totalApply={item.JobInfo.TotalApply}
                  isStopped={item.JobInfo.IsStopped}
                />
              )}
            </div>
            <p className="job-describ">{item.JobBase.JobDescrib}</p>
          </article>
        ))}
        <div className="pagination-wrapper">
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={total}
            onChange={(page) => onPageChange?.(page)}
            showSizeChanger={false}
          />
        </div>
      </div>
    </div>
  )
}

export default JobPageList