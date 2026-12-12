import { useEffect, useState } from 'react'
import { Radio, Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import { jobApi } from '@/shared/services/httpClient'
import JobSearchContent from './JobSearchContent'
import type { JobSearchStoreHook } from '@/store/jobSearchStore'
import './JobPublishMain.css'

interface JobPublishMainProps {
  store: JobSearchStoreHook
}

const JobPublishMain = ({ store }: JobPublishMainProps) => {
  const navigate = useNavigate()
  const [selectedOption, setSelectedOption] = useState(1)
  const [totalPublish, setTotalPublish] = useState(0)
  const [totalStop, setTotalStop] = useState(0)
  const totalCreate = totalPublish + totalStop

  const { initPageSearch } = store()

  useEffect(() => {
    const fetchStats = async () => {
      const res = await jobApi.jobGetCreateInfo()
      setTotalPublish(res.TotalPublish ?? 0)
      setTotalStop(res.TotalStop ?? 0)
    }
    fetchStats()
  }, [])

  useEffect(() => {
    initPageSearch(selectedOption)
  }, [selectedOption, initPageSearch])

  const handleOptionChange = (value: number) => {
    setSelectedOption(value)
  }

  return (
    <div className="job-publish-main">
      <div className="publish-info-bar">
        <Radio.Group
          value={selectedOption}
          onChange={(e) => handleOptionChange(e.target.value)}
          size="large"
        >
          <Radio.Button value={1} className="radio-btn">
            总创建 <span className="count">{totalCreate}</span>
          </Radio.Button>
          <Radio.Button value={2} className="radio-btn">
            总发布 <span className="count">{totalPublish}</span>
          </Radio.Button>
          <Radio.Button value={3} className="radio-btn">
            总停止 <span className="count">{totalStop}</span>
          </Radio.Button>
        </Radio.Group>
        <Button type="primary" shape="round" className="create-btn" onClick={() => navigate('/job/create')}>
          新建岗位
        </Button>
      </div>
      <div className="publish-job-list">
        <JobSearchContent store={store} />
      </div>
    </div>
  )
}

export default JobPublishMain