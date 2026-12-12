import { useState } from 'react'
import { Modal, Form, Input, Button, message } from 'antd'
import useUserStore from '@/store/userStore'
import Captcha from '@/features/auth/components/Captcha'
import './ChangePwdDialog.css'

const ChangePwdDialog = () => {
  const { changePwdDialogVisible, setChangePwdDialogVisible, changePassword, clearAuth, setLoginDialogVisible } = useUserStore()
  const [loading, setLoading] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string>('')
  const [form] = Form.useForm()

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (!captchaToken) {
        message.warning('请先完成安全验证')
        return
      }
      setLoading(true)
      await changePassword({ oldpw: values.oldPassword, newpw: values.newPassword, token: captchaToken })
      message.success('密码修改成功，请重新登录')
      setChangePwdDialogVisible(false)
      clearAuth()
      setLoginDialogVisible(true)
      setCaptchaToken('')
      form.resetFields()
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'errorFields' in error) return
      message.error((error as Error).message || '修改失败')
    } finally {
      setLoading(false)
    }
  }

  const renderCaptchaField = () => (
    <Form.Item label="安全验证" required>
      <Captcha
        onVerifySuccess={(token: string) => setCaptchaToken(token)}
        onVerifyFail={() => setCaptchaToken('')}
      />
    </Form.Item>
  )

  return (
    <Modal
      open={changePwdDialogVisible}
      onCancel={() => setChangePwdDialogVisible(false)}
      title="修改密码"
      width={480}
      destroyOnHidden
      footer={
        <div className="dialog-footer">
          <Button onClick={() => setChangePwdDialogVisible(false)}>取消</Button>
          <Button type="primary" loading={loading} onClick={handleSubmit}>
            确认修改
          </Button>
        </div>
      }
    >
      <Form form={form} layout="vertical" requiredMark={false} size="middle">
        <Form.Item
          name="oldPassword"
          label="旧密码"
          rules={[{ required: true, message: '请输入旧密码' }]}
        >
          <Input.Password placeholder="请输入当前密码" />
        </Form.Item>
        <Form.Item
          name="newPassword"
          label="新密码"
          rules={[
            { required: true, message: '请输入新密码' },
            { pattern: /^[A-Za-z0-9_]{6,20}$/, message: '6-20位字母、数字、下划线' },
          ]}
        >
          <Input.Password placeholder="6-20位字母、数字、下划线" />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="确认新密码"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: '请再次输入新密码' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve()
                }
                return Promise.reject(new Error('两次输入的密码不一致'))
              },
            }),
          ]}
        >
          <Input.Password placeholder="请再次输入新密码" />
        </Form.Item>
        {renderCaptchaField()}
      </Form>
    </Modal>
  )
}

export default ChangePwdDialog