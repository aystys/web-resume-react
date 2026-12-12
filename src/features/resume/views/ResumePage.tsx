import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Modal } from 'antd'
import ResumeMain from '../components/ResumeMain'
import { resumeApi } from '@/shared/services/httpClient'
import type { DtoResumeChangeReq } from '@/shared/services/gen/data-contracts'
import type { InputMode } from '@/shared/types'

const getDefaultResumeData = (): DtoResumeChangeReq => ({
  name: '',
  dstjob: '',
  birthdate: '',
  email: '',
  telephone: '',
  live: '',
  education: [{ beginTime: '', endTime: '', school: '', major: '', degree: '本科' }],
  skill: ['', '', ''],
  experience: [
    { beginTime: '', endTime: '', company: '', describe: '' },
    { beginTime: '', endTime: '', company: '', describe: '' },
    { beginTime: '', endTime: '', company: '', describe: '' },
  ],
  project: [
    { name: '', describe: '' },
    { name: '', describe: '' },
    { name: '', describe: '' },
  ],
  judge: '',
})

interface ResumePageProps {
  isMy?: boolean
}

const ResumePage = ({ isMy = false }: ResumePageProps) => {
  const { resume_id } = useParams<{ resume_id: string }>()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [resumeMode, setResumeMode] = useState<InputMode>()
  const [resumeData, setResumeData] = useState<DtoResumeChangeReq>(getDefaultResumeData())

  const loadResume = useCallback(async () => {
    setLoading(true)
    try {
      if (isMy) {
        const res = await resumeApi.resumeGet()
        if (res == null || (typeof res === 'object' && Object.keys(res).length === 0)) {
          try {
            await Modal.confirm({
              title: '提示',
              content: '您还没有简历，是否现在创建？',
              okText: '创建',
              cancelText: '取消',
              type: 'warning',
            })
            setResumeMode('create')
            setResumeData(getDefaultResumeData())
          } catch {
            navigate('/index')
            return
          }
        } else {
          setResumeMode('owner_view')
          setResumeData(JSON.parse(res))
        }
      } else if (resume_id) {
        setResumeMode('other_view')
        const res = await resumeApi.resumeGet({ resume_id })
        setResumeData(JSON.parse(res))
      }
    } catch (error) {
      console.error('Resume error:', error)
    } finally {
      setLoading(false)
    }
  }, [isMy, resume_id, navigate])

  useEffect(() => {
    loadResume()
  }, [loadResume])

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 60 }}>加载中...</div>
  }

  return (
    <div style={{ backgroundColor: 'rgb(248, 249, 250)' }}>
      <div className="loading-overlay" style={{ position: 'relative', minHeight: 400 }}>
        <ResumeMain mode={resumeMode!} resumeData={resumeData} onResumeDataChange={setResumeData} />
      </div>
    </div>
  )
}

export default ResumePage