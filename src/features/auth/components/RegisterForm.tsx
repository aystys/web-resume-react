import { Form, Input, Alert } from 'antd'
import type { FormInstance } from 'antd'
import CaptchaField from './CaptchaField'
import { usernameRules, passwordRules } from './formRules'

interface RegisterFormProps {
  form: FormInstance
  roleLabel: string
  onCaptchaChange: (token: string) => void
}

const RegisterForm = ({ form, roleLabel, onCaptchaChange }: RegisterFormProps) => (
  <Form form={form} layout="vertical" requiredMark={false} size="middle">
    <Form.Item name="username" label="用户名" rules={usernameRules}>
      <Input placeholder="字母开头，6-20位" maxLength={20} />
    </Form.Item>
    <Form.Item name="password" label="密码" rules={passwordRules}>
      <Input.Password placeholder="请输入密码" />
    </Form.Item>
    <Form.Item
      name="confirmPassword"
      label="确认密码"
      dependencies={['password']}
      rules={[
        { required: true, message: '请再次输入密码' },
        ({ getFieldValue }) => ({
          validator(_, value) {
            if (!value || getFieldValue('password') === value) {
              return Promise.resolve()
            }
            return Promise.reject(new Error('两次输入的密码不一致'))
          },
        }),
      ]}
    >
      <Input.Password placeholder="请再次输入密码" />
    </Form.Item>
    <Alert
      message={`您正在注册为${roleLabel}`}
      type="info"
      showIcon
      style={{ marginBottom: 16 }}
    />
    <CaptchaField onTokenChange={onCaptchaChange} />
  </Form>
)

export default RegisterForm
