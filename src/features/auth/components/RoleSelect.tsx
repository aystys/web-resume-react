import { Button } from 'antd'

export type RoleValue = 'jobseeker' | 'recruiter'

const roleOptions = [
  { value: 'jobseeker' as const, label: '求职者', icon: '👤', desc: '寻找心仪的工作机会' },
  { value: 'recruiter' as const, label: '招聘者', icon: '🏢', desc: '发布职位，招募人才' },
]

interface RoleSelectProps {
  onSelect: (role: RoleValue) => void
  onBack: () => void
}

const RoleSelect = ({ onSelect, onBack }: RoleSelectProps) => (
  <div className="role-select-container">
    <p className="role-tip">请选择您的身份，我们将为您提供专属服务</p>
    <div className="role-cards">
      {roleOptions.map((role) => (
        <div
          key={role.value}
          className="role-card"
          onClick={() => onSelect(role.value)}
        >
          <div className="role-icon">{role.icon}</div>
          <div className="role-name">{role.label}</div>
          <div className="role-desc">{role.desc}</div>
        </div>
      ))}
    </div>
    <div className="role-back">
      <Button type="link" onClick={onBack}>
        返回登录
      </Button>
    </div>
  </div>
)

export default RoleSelect
