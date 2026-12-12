import { RouterProvider } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import { router } from './router'
import zhCN from 'antd/locale/zh_CN'
import LoginDialog from '@/features/auth/components/LoginDialog'
import ChangePwdDialog from '@/features/auth/components/ChangePwdDialog'

const App = () => {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#409eff',
        },
      }}
    >
      <RouterProvider router={router} />
      <LoginDialog />
      <ChangePwdDialog />
    </ConfigProvider>
  )
}

export default App