import { useState, useEffect } from 'react'
import { Button } from 'antd'
import { jobApi } from '@/shared/services/httpClient'
import type { DtoJobMutiData, DtoJobBaseData } from '@/shared/services/gen/data-contracts'
import JobPageList from './JobPageList'
import './JobApplyMain.css'

const JobApplyMain = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const [totalApply, setTotalApply] = useState(0)
  const [applyList, setApplyList] = useState<DtoJobMutiData[]>([])

  const getApplyJobList = async (page: number, needReturnTotal: boolean) => {
    try {
      const res = await jobApi.jobGetApply({
        PageNum: page,
        PageSize: 10,
        ReturnCount: needReturnTotal,
      })
      setApplyList(res.JobBaseList.map((item: DtoJobBaseData) => ({ JobBase: item })))
      if (needReturnTotal) {
        setTotalApply(res.TotalCount ?? 0)
      }
    } catch (error) {
      console.error('获取岗位列表失败:', error)
    }
  }

  useEffect(() => {
    getApplyJobList(1, true)
  }, [])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    getApplyJobList(page, false)
  }

  return (
    <div className="job-apply-main">
      <div className="apply-info-bar">
        <Button type="primary" shape="round" className="create-btn">
          您已投递 {totalApply} 个岗位
        </Button>
      </div>
      <div className="apply-job-list">
        <JobPageList
          jobDataList={applyList}
          showExtra={false}
          currentPage={currentPage}
          pageSize={10}
          total={totalApply}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  )
}

export default JobApplyMain