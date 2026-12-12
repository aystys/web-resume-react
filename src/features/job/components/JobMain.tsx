import { useState, useEffect, useMemo, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Input, Select, Button, message, Modal } from 'antd'
import { jobApi, resumeApi } from '@/shared/services/httpClient'
import { getJobFilter } from '@/shared/services/jobFilter'
import useUserStore from '@/store/userStore'
import { DtoUserRole } from '@/shared/services/gen/data-contracts'
import type { DtoJobBaseData, DtoJobCreateReq, DtoJobPartData } from '@/shared/services/gen/data-contracts'
import JobInfo from './JobInfo'
import './JobMain.css'

const { TextArea } = Input

type Mode = 'view' | 'create' | 'change'

interface JobInfoData {
  TotalApply: number
  IsStopped: boolean
}

interface JobMainProps {
  isCreate?: boolean
}

const JobMain = ({ isCreate = false }: JobMainProps) => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { userInfo } = useUserStore()

  const [mode, setMode] = useState<Mode>('view')
  const [formData, setFormData] = useState<DtoJobBaseData>({
    JobTitle: '',
    JobCity: '',
    JobPart1: '',
    JobPart2: '',
    JobDescrib: '',
    JobDemand: '',
    JobId: '',
    JobCreateTime: '',
  })
  const [jobInfo, setJobInfo] = useState<JobInfoData | null>(null)
  const [filterCities, setFilterCities] = useState<string[]>([])
  const [filterParts, setFilterParts] = useState<DtoJobPartData[]>([])
  const [backupData, setBackupData] = useState<DtoJobBaseData | null>(null)

  const isEditing = mode === 'create' || mode === 'change'

  const currentPart2Options = useMemo(() => {
    const part = filterParts.find((p) => p.JobPart1 === formData.JobPart1)
    return part ? part.JobPart2 : []
  }, [filterParts, formData.JobPart1])

  const showExtra = userInfo?.role === DtoUserRole.HR && mode === 'view'

  const loadJobData = useCallback(async (jobId: string) => {
    try {
      const res = await jobApi.jobOpen({ JobId: jobId })
      setFormData({
        JobTitle: res.JobBase.JobTitle,
        JobCity: res.JobBase.JobCity,
        JobPart1: res.JobBase.JobPart1,
        JobPart2: res.JobBase.JobPart2,
        JobDescrib: res.JobBase.JobDescrib,
        JobDemand: res.JobBase.JobDemand,
        JobId: res.JobBase.JobId,
        JobCreateTime: res.JobBase.JobCreateTime,
      })
      if (res.JobInfo) {
        setJobInfo({ TotalApply: res.JobInfo.TotalApply, IsStopped: res.JobInfo.IsStopped })
      } else {
        setJobInfo(null)
      }
    } catch {
      message.error('加载职位信息失败')
    }
  }, [])

  const loadFilterData = useCallback(async () => {
    try {
      const res = await getJobFilter()
      setFilterCities(res.JobCity)
      setFilterParts(res.JobPart)
    } catch {
      message.error('加载筛选数据失败')
    }
  }, [])

  const initCreateDefaults = useCallback(() => {
    if (filterCities.length > 0) {
      setFormData((prev) => ({ ...prev, JobCity: filterCities[0] }))
    }
    if (filterParts.length > 0) {
      setFormData((prev) => ({ ...prev, JobPart1: filterParts[0].JobPart1 }))
      if (filterParts[0].JobPart2.length > 0) {
        setFormData((prev) => ({ ...prev, JobPart2: filterParts[0].JobPart2[0] }))
      }
    }
  }, [filterCities, filterParts])

  useEffect(() => {
    if (isCreate) {
      loadFilterData().then(() => {
        setMode('create')
        initCreateDefaults()
      })
    } else if (id) {
      loadJobData(id).then(() => setMode('view'))
    }
    // 仅挂载时执行一次：isCreate 与 id 在组件生命周期内固定
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleApply = async () => {
    const res = await resumeApi.resumeGet()
    if (res == null || (typeof res === 'object' && Object.keys(res).length === 0)) {
      await Modal.confirm({
        title: '提示',
        content: '您还没有简历，是否创建？',
        okText: '确定',
        cancelText: '取消',
        type: 'warning',
        onCancel: () => {}, // 显式空函数，表明取消时不做任何事
        onOk: async () => {
          // 跳转创建页
          window.open('/resume/my', '_blank')
        },
      })
    } else {
      await Modal.confirm({
        title: '提示',
        content: '您已有简历，是否直接投递？',
        okText: '直接投递',
        cancelText: '检查简历',
        type: 'warning',
        onCancel: () => {
          window.open('/resume/my', '_blank')
        },
        onOk: async () => {
          try {
            await resumeApi.resumeApply({ JobId: formData.JobId })
            message.success('投递成功')
          } catch (error) {
            console.error('投递简历时捕获到错误:', error);
            message.error('投递失败，请稍后重试')
          }
        },
      })
    }
  }

  const handleSubmit = async () => {
    if (!formData.JobTitle || !formData.JobDescrib || !formData.JobDemand) {
      message.warning('请填写完整信息')
      return
    }

    const payload: DtoJobCreateReq = {
      JobTitle: formData.JobTitle,
      JobCity: formData.JobCity,
      JobPart1: formData.JobPart1,
      JobPart2: formData.JobPart2,
      JobDescrib: formData.JobDescrib,
      JobDemand: formData.JobDemand,
    }

    try {
      if (mode === 'create') {
        await jobApi.jobCreate(payload)
        message.success('职位创建成功')
        navigate(-1)
      } else if (mode === 'change') {
        await jobApi.jobChange({ JobId: formData.JobId, Data: payload })
        message.success('职位修改成功')
        setMode('view')
        await loadJobData(formData.JobId)
      }
    } catch {
      message.error('操作失败，请稍后重试')
    }
  }

  return (
    <article className="job-article">
      <div className="job-title-wrap">
        {isEditing ? (
          <Input
            value={formData.JobTitle}
            onChange={(e) => setFormData((prev) => ({ ...prev, JobTitle: e.target.value }))}
            placeholder="职位标题"
            className="job-title-input"
            variant="borderless"
            style={{ fontSize: 30, fontWeight: 600 }}
          />
        ) : (
          <h1 className="job-title-text">{formData.JobTitle}</h1>
        )}
      </div>

      <div className="job-meta-row">
        {!isEditing ? (
          <span className="meta-text">{formData.JobCity}</span>
        ) : (
          <Select
            value={formData.JobCity}
            onChange={(val) => setFormData((prev) => ({ ...prev, JobCity: val }))}
            className="meta-select"
            style={{ width: 120 }}
          >
            {filterCities.map((city) => (
              <Select.Option key={city} value={city}>
                {city}
              </Select.Option>
            ))}
          </Select>
        )}

        <span className="divider">|</span>

        {!isEditing ? (
          <span className="meta-text">{formData.JobPart1}</span>
        ) : (
          <Select
            value={formData.JobPart1}
            onChange={(val) => setFormData((prev) => ({ ...prev, JobPart1: val, JobPart2: '' }))}
            className="meta-select"
            style={{ width: 120 }}
          >
            {filterParts.map((part) => (
              <Select.Option key={part.JobPart1} value={part.JobPart1}>
                {part.JobPart1}
              </Select.Option>
            ))}
          </Select>
        )}

        <span className="divider-dash">-</span>

        {!isEditing ? (
          <span className="meta-text">{formData.JobPart2}</span>
        ) : (
          <Select
            value={formData.JobPart2}
            onChange={(val) => setFormData((prev) => ({ ...prev, JobPart2: val }))}
            className="meta-select"
            style={{ width: 120 }}
          >
            {currentPart2Options.map((item) => (
              <Select.Option key={item} value={item}>
                {item}
              </Select.Option>
            ))}
          </Select>
        )}

        {formData.JobId && (
          <>
            <span className="divider">|</span>
            <span className="job-id">职位ID：{formData.JobId}</span>
          </>
        )}
        {formData.JobCreateTime && (
          <>
            <span className="divider">|</span>
            <time className="job-time">{formData.JobCreateTime.slice(0, 10)}</time>
          </>
        )}
        {showExtra && jobInfo && (
          <JobInfo
            jobId={formData.JobId}
            totalApply={jobInfo.TotalApply}
            isStopped={jobInfo.IsStopped}
          />
        )}
      </div>

      <div className="section-label">职位描述</div>
      {!isEditing ? (
        <p className="content-text">{formData.JobDescrib}</p>
      ) : (
        <TextArea
          value={formData.JobDescrib}
          onChange={(e) => setFormData((prev) => ({ ...prev, JobDescrib: e.target.value }))}
          placeholder="请输入职位描述"
          autoSize={{ minRows: 6, maxRows: 12 }}
          className="textarea-field"
        />
      )}

      <div className="section-label">职位要求</div>
      {!isEditing ? (
        <p className="content-text">{formData.JobDemand}</p>
      ) : (
        <TextArea
          value={formData.JobDemand}
          onChange={(e) => setFormData((prev) => ({ ...prev, JobDemand: e.target.value }))}
          placeholder="请输入职位要求"
          autoSize={{ minRows: 6, maxRows: 12 }}
          className="textarea-field"
        />
      )}

      <div className="job-page">
        <div className="job-actions">
          {userInfo?.role === DtoUserRole.Seeker && mode === 'view' && (
            <>
              <Button type="primary" onClick={handleApply}>
                投递
              </Button>
              <Button type="default" onClick={() => navigate(`/interview/${formData.JobId}`)}>
                AI 面试
              </Button>
            </>
          )}
          {userInfo?.role === DtoUserRole.HR && mode === 'view' && (
            <Button type="default" onClick={() => { setBackupData({ ...formData }); setMode('change') }}>
              修改
            </Button>
          )}
          {isEditing && (
            <>
              <Button type="primary" onClick={handleSubmit}>提交</Button>
              <Button type="default" onClick={() => {
                if (mode === 'change' && backupData) {
                  setFormData(backupData)
                  setBackupData(null)
                  setMode('view')
                } else {
                  navigate(-1)
                }
              }}>取消</Button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

export default JobMain