import { useState } from 'react'
import { Button, message } from 'antd'
import DataRange from '@/shared/components/DataRange'
import ArrayField from './ArrayField'
import { resumeApi } from '@/shared/services/httpClient'
import type { DtoResumeChangeReq, DtoResumeEducation, DtoResumeExperience, DtoResumeProject } from '@/shared/services/gen/data-contracts'
import type { InputMode, InternalMode } from '@/shared/types'
import './ResumeMain.css'

interface ResumeMainProps {
  mode: InputMode
  resumeData: DtoResumeChangeReq
  onResumeDataChange: (data: DtoResumeChangeReq) => void
}

const ResumeMain = ({ mode, resumeData, onResumeDataChange }: ResumeMainProps) => {
  const [currentMode, setCurrentMode] = useState<InternalMode>(mode)
  const [originalData, setOriginalData] = useState<DtoResumeChangeReq | null>(null)

  const isReadOnly = currentMode === 'other_view' || currentMode === 'owner_view'

  const updateField = <K extends keyof DtoResumeChangeReq>(field: K, value: DtoResumeChangeReq[K]) => {
    onResumeDataChange({ ...resumeData, [field]: value })
  }

  // Validation
  const validateData = (): boolean => {
    const d = resumeData
    if (!d.name?.trim()) { message.warning('请输入姓名'); return false }
    if (!d.dstjob?.trim()) { message.warning('请输入期望职位'); return false }
    if (!d.telephone?.trim()) { message.warning('请输入电话'); return false }
    if (!d.birthdate?.trim()) { message.warning('请输入出生日期'); return false }
    if (!d.email?.trim()) { message.warning('请输入邮箱'); return false }
    if (!d.live?.trim()) { message.warning('请输入居住地'); return false }
    if (!d.education?.length || d.education.some(edu => !edu.beginTime || !edu.endTime || !edu.school || !edu.major || !edu.degree)) {
      message.warning('请输入完整的教育经历'); return false
    }
    if (!d.skill?.length || d.skill.some(s => !s.trim())) { message.warning('请输入技能'); return false }
    if (!d.experience?.length || d.experience.some(exp => !exp.beginTime || !exp.endTime || !exp.company || !exp.describe)) {
      message.warning('请输入完整的工作经历'); return false
    }
    if (!d.project?.length || d.project.some(proj => !proj.name || !proj.describe)) {
      message.warning('请输入完整项目经验'); return false
    }
    if (!d.judge?.trim()) { message.warning('请输入自我评价'); return false }
    return true
  }

  const handleSave = async () => {
    if (!validateData()) return
    try {
      if (currentMode === 'create') {
        await resumeApi.resumeCreate(resumeData)
        message.success('简历创建成功')
      } else if (currentMode === 'change') {
        await resumeApi.resumeChange(resumeData)
        message.success('修改成功')
        setOriginalData(null)
      }
      setCurrentMode('owner_view')
    } catch {
      message.error('操作失败')
    }
  }

  const handleChange = () => {
    if (currentMode === 'owner_view') {
      setCurrentMode('change')
      setOriginalData(JSON.parse(JSON.stringify(resumeData)))
    }
  }

  const cancelEdit = () => {
    if (originalData) {
      onResumeDataChange(originalData)
      setOriginalData(null)
    }
    message.info('已取消编辑')
    setCurrentMode(mode)
  }

  return (
    <article className="resume-article">
      {/* Basic Info */}
      <div className="header-base">
        <div className="header-row">
          <input
            className="name-input"
            type="text"
            value={resumeData.name}
            onChange={(e) => updateField('name', e.target.value)}
            readOnly={isReadOnly}
            placeholder="赵钱孙"
            maxLength={5}
          />
          <div className="intention-body">
            <span className="label">求职意向：</span>
            <input
              type="text"
              value={resumeData.dstjob}
              onChange={(e) => updateField('dstjob', e.target.value)}
              readOnly={isReadOnly}
              maxLength={10}
              placeholder="请输入求职意向"
            />
          </div>
        </div>
        <div className="header-row">
          <span className="label">生日：</span>
          <input
            type="text"
            value={resumeData.birthdate}
            onChange={(e) => updateField('birthdate', e.target.value)}
            readOnly={isReadOnly}
            placeholder="2022.09.01"
            maxLength={10}
          />
          <span className="label">邮箱：</span>
          <input
            type="email"
            value={resumeData.email}
            onChange={(e) => updateField('email', e.target.value)}
            readOnly={isReadOnly}
            maxLength={25}
          />
        </div>
        <div className="header-row">
          <span className="label">电话：</span>
          <input
            type="tel"
            value={resumeData.telephone}
            onChange={(e) => updateField('telephone', e.target.value)}
            readOnly={isReadOnly}
            maxLength={14}
          />
          <span className="label">现居：</span>
          <input
            type="text"
            value={resumeData.live}
            onChange={(e) => updateField('live', e.target.value)}
            readOnly={isReadOnly}
            maxLength={8}
          />
        </div>
      </div>

      <div className="header-line-dark"></div>
      <div className="header-line-light"></div>

      <div className="body-container">
        {/* Education */}
        <div className="section">
          <div className="title-row">
            <h2 className="section-title">教育背景</h2>
            <span className="title-line"></span>
          </div>
          <div className="section-main">
            <ArrayField
              items={resumeData.education}
              readonly={isReadOnly}
              max={3}
              maxMessage="最多添加3项教育经历"
              minMessage="至少保留1项教育经历"
              createItem={(): DtoResumeEducation => ({ beginTime: '', endTime: '', school: '', major: '', degree: '本科' })}
              onChange={(education) => updateField('education', education)}
              renderItem={(edu, _index, updateEdu) => (
                <div className="item-content">
                  <DataRange
                    begin={edu.beginTime}
                    end={edu.endTime}
                    readonly={isReadOnly}
                    onChange={(type, value) =>
                      updateEdu({ ...edu, [type === 'begin' ? 'beginTime' : 'endTime']: value })
                    }
                  />
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) => updateEdu({ ...edu, school: e.target.value })}
                    readOnly={isReadOnly}
                    placeholder="毕业院校"
                    maxLength={15}
                  />
                  <input
                    type="text"
                    value={edu.major}
                    onChange={(e) => updateEdu({ ...edu, major: e.target.value })}
                    readOnly={isReadOnly}
                    maxLength={15}
                    placeholder="专业名称"
                  />
                  <select
                    value={edu.degree}
                    onChange={(e) => updateEdu({ ...edu, degree: e.target.value })}
                    disabled={isReadOnly}
                  >
                    <option>本科</option><option>硕士</option><option>博士</option>
                    <option>博士后</option><option>专科</option><option>其他</option>
                  </select>
                </div>
              )}
            />
          </div>
        </div>

        {/* Skills */}
        <div className="section">
          <div className="title-row">
            <h2 className="section-title">个人技能</h2>
            <span className="title-line"></span>
          </div>
          <div className="section-main vertical">
            <ArrayField
              items={resumeData.skill}
              readonly={isReadOnly}
              max={5}
              maxMessage="最多添加5项技能"
              minMessage="至少保留1项技能"
              createItem={() => ''}
              onChange={(skill) => updateField('skill', skill)}
              renderItem={(skill, _index, updateSkill) => (
                <input
                  type="text"
                  value={skill}
                  onChange={(e) => updateSkill(e.target.value)}
                  readOnly={isReadOnly}
                  placeholder="输入技能"
                />
              )}
            />
          </div>
        </div>

        {/* Experience */}
        <div className="section work-section">
          <div className="title-row">
            <h2 className="section-title">工作经历</h2>
            <span className="title-line"></span>
          </div>
          <div className="section-main vertical">
            <ArrayField
              items={resumeData.experience}
              readonly={isReadOnly}
              max={5}
              maxMessage="最多添加5段工作经历"
              minMessage="至少保留1段工作经历"
              createItem={(): DtoResumeExperience => ({ beginTime: '', endTime: '', company: '', describe: '' })}
              onChange={(experience) => updateField('experience', experience)}
              renderItem={(exp, _index, updateExp) => (
                <div className="item-content">
                  <DataRange
                    begin={exp.beginTime}
                    end={exp.endTime}
                    readonly={isReadOnly}
                    onChange={(type, value) =>
                      updateExp({ ...exp, [type === 'begin' ? 'beginTime' : 'endTime']: value })
                    }
                  />
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => updateExp({ ...exp, company: e.target.value })}
                    readOnly={isReadOnly}
                    placeholder="公司"
                    maxLength={15}
                  />
                  <input
                    type="text"
                    value={exp.describe}
                    onChange={(e) => updateExp({ ...exp, describe: e.target.value })}
                    readOnly={isReadOnly}
                    placeholder="主要经历"
                    maxLength={15}
                  />
                </div>
              )}
            />
          </div>
        </div>

        {/* Project */}
        <div className="section project-section">
          <div className="title-row">
            <h2 className="section-title">项目经验</h2>
            <span className="title-line"></span>
          </div>
          <div className="section-main vertical">
            <ArrayField
              items={resumeData.project}
              readonly={isReadOnly}
              max={4}
              maxMessage="最多添加4个项目"
              minMessage="至少保留1个项目"
              createItem={(): DtoResumeProject => ({ name: '', describe: '' })}
              onChange={(project) => updateField('project', project)}
              renderItem={(project, _index, updateProject) => (
                <>
                  <input
                    type="text"
                    value={project.name}
                    onChange={(e) => updateProject({ ...project, name: e.target.value })}
                    readOnly={isReadOnly}
                    placeholder="项目名"
                    maxLength={10}
                  />
                  <input
                    type="text"
                    value={project.describe}
                    onChange={(e) => updateProject({ ...project, describe: e.target.value })}
                    readOnly={isReadOnly}
                    placeholder="项目简述"
                    maxLength={30}
                  />
                </>
              )}
            />
          </div>
        </div>

        {/* Self Evaluation */}
        <div className="section">
          <div className="title-row">
            <h2 className="section-title">自我评价</h2>
            <span className="title-line"></span>
          </div>
          <div className="section-main">
            <input
              type="text"
              value={resumeData.judge}
              onChange={(e) => updateField('judge', e.target.value)}
              readOnly={isReadOnly}
              placeholder="工作认真积极负责"
              maxLength={50}
              className="judge-input"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="actions">
        {currentMode === 'owner_view' && (
          <Button type="primary" onClick={handleChange}>修改简历</Button>
        )}
        {!isReadOnly && (
          <Button type="primary" onClick={handleSave}>保存</Button>
        )}
        {currentMode === 'change' && (
          <Button onClick={cancelEdit}>取消</Button>
        )}
      </div>
    </article>
  )
}

export default ResumeMain
