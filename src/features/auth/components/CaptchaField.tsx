import { Form } from 'antd'
import Captcha from '@/features/auth/components/Captcha'

interface CaptchaFieldProps {
  onTokenChange: (token: string) => void
}

const CaptchaField = ({ onTokenChange }: CaptchaFieldProps) => (
  <Form.Item label="安全验证" required>
    <Captcha
      onVerifySuccess={(token: string) => onTokenChange(token)}
      onVerifyFail={() => onTokenChange('')}
    />
  </Form.Item>
)

export default CaptchaField
