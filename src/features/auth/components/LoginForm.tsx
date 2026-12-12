import { Form, Input } from 'antd'
import type { FormInstance } from 'antd'
import CaptchaField from './CaptchaField'
import { usernameRules, passwordRules } from './formRules'

interface LoginFormProps {
  form: FormInstance
  onCaptchaChange: (token: string) => void
}

const LoginForm = ({ form, onCaptchaChange }: LoginFormProps) => (
  <Form form={form} layout="vertical" requiredMark={false} size="middle">
    <Form.Item name="username" label="用户名" rules={usernameRules}>
      <Input placeholder="字母开头，6-20位" maxLength={20} />
    </Form.Item>
    <Form.Item name="password" label="密码" rules={passwordRules}>
      <Input.Password placeholder="请输入密码" />
    </Form.Item>
    <CaptchaField onTokenChange={onCaptchaChange} />
  </Form>
)

export default LoginForm
