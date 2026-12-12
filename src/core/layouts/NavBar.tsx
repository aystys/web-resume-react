import { useNavigate, useLocation } from 'react-router-dom'
import { Button, Dropdown, Avatar, Badge } from 'antd'
import {
  UserOutlined,
  MessageOutlined,
  StarOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'
import useUserStore from '@/store/userStore'
import { DtoUserRole } from '@/shared/services/gen/data-contracts'
import type { MenuProps } from 'antd'
import './NavBar.css'

const NavBar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { token, userInfo, setLoginDialogVisible, setChangePwdDialogVisible, logout } = useUserStore()

  const navItems = [
    { label: '首页', to: '/' },
    { label: '热门', to: '/hot' },
    { label: '关于', to: '/about' },
  ]

  const getMenuItems = (): MenuProps['items'] => {
    const items: MenuProps['items'] = []
    const role = userInfo?.role

    if (role === DtoUserRole.HR) {
      items.push({ key: 'myPublish', label: '我的发布' })
    } else if (role === DtoUserRole.Seeker) {
      items.push({ key: 'myResume', label: '我的简历' })
      items.push({ key: 'myApply', label: '我的投递' })
    }

    items.push(
      { type: 'divider' as const },
      { key: 'password', label: '修改密码' },
      { key: 'logout', label: '退出登录' }
    )
    return items
  }

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    switch (key) {
      case 'myPublish':
        window.open('/job/my-publish', '_blank')
        break
      case 'myResume':
        window.open('/resume/my', '_blank')
        break
      case 'myApply':
        window.open('/job/my-apply', '_blank')
        break
      case 'password':
        setChangePwdDialogVisible(true)
        break
      case 'logout':
        logout()
        break
    }
  }

  return (
    <nav className="custom-navbar">
      <div className="nav-left">
        {navItems.map((item) => (
          <a
            key={item.to}
            className={`nav-item ${location.pathname === item.to ? 'active' : ''}`}
            onClick={() => navigate(item.to)}
          >
            {item.label}
          </a>
        ))}
      </div>

      <div className="nav-right">
        <div className="nav-login">
          {!token ? (
            <Button
              type="primary"
              shape="circle"
              className="login-btn"
              onClick={() => setLoginDialogVisible(true)}
            >
              登录
            </Button>
          ) : (
            <Dropdown menu={{ items: getMenuItems(), onClick: handleMenuClick }} trigger={['hover']}>
              <Avatar size={40} icon={<UserOutlined />} className="avatar-img" />
            </Dropdown>
          )}
        </div>

        <div className="nav-icon-item" onClick={() => console.log('跳转消息列表')}>
          <Badge count={5} size="small" className="message-badge">
            <MessageOutlined style={{ fontSize: 22 }} />
          </Badge>
          <span>消息</span>
        </div>
        <div className="nav-icon-item" onClick={() => console.log('跳转收藏列表')}>
          <StarOutlined style={{ fontSize: 22 }} />
          <span>收藏</span>
        </div>
        <div className="nav-icon-item" onClick={() => console.log('跳转历史记录')}>
          <ClockCircleOutlined style={{ fontSize: 22 }} />
          <span>历史</span>
        </div>
      </div>
    </nav>
  )
}

export default NavBar