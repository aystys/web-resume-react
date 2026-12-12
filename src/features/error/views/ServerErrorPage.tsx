import { Button, Result } from 'antd'
import { useNavigate } from 'react-router-dom'

const ServerErrorPage = () => {
  const navigate = useNavigate()
  return (
    <Result
      status="500"
      title="500"
      subTitle="抱歉，服务器开小差了，请稍后再试"
      extra={<Button type="primary" onClick={() => navigate('/')}>返回首页</Button>}
    />
  )
}

export default ServerErrorPage