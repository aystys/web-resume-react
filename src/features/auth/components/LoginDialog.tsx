import { useState } from 'react'
import { Modal, Button, message, Form } from 'antd'
import useUserStore from '@/store/userStore'
import { DtoUserRole } from '@/shared/services/gen/data-contracts'
import type { AuthStep } from '@/shared/types'
import LoginForm from './LoginForm'
import RegisterForm from './RegisterForm'
import RoleSelect, { RoleValue } from './RoleSelect'
import './LoginDialog.css'

const roleLabelMap = { jobseeker: '求职者', recruiter: '招聘者' }

const LoginDialog = () => {
  const { loginDialogVisible, setLoginDialogVisible, login, register } = useUserStore()
  const [step, setStep] = useState<AuthStep>('login')
  const [selectedRole, setSelectedRole] = useState<RoleValue>('jobseeker')
  const [loading, setLoading] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string>('')
  const [loginForm] = Form.useForm()
  const [registerForm] = Form.useForm()

  const getTitle = () => {
    const titles: Record<AuthStep, string> = {
      login: '用户登录',
      'choose-role': '选择身份',
      register: `注册${roleLabelMap[selectedRole]}`,
    }
    return titles[step]
  }

  const handleLogin = async () => {
    try {
      const values = await loginForm.validateFields()
      if (!captchaToken) {
        message.warning('请先完成安全验证')
        return
      }
      setLoading(true)
      await login({
        username: values.username,
        password: values.password,
        token: captchaToken,
      })
      message.success('登录成功！')
      setCaptchaToken('')
      loginForm.resetFields()
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'errorFields' in error) return
      message.error((error as Error).message || '登录失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async () => {
    try {
      const values = await registerForm.validateFields()
      if (!captchaToken) {
        message.warning('请先完成安全验证')
        return
      }
      setLoading(true)
      const role = selectedRole === 'recruiter' ? DtoUserRole.HR : DtoUserRole.Seeker
      await register({
        username: values.username,
        password: values.password,
        role,
        token: captchaToken,
      })
      message.success('注册成功！请登录')
      setStep('login')
      loginForm.setFieldsValue({ username: values.username, password: '' })
      registerForm.resetFields()
      setCaptchaToken('')
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'errorFields' in error) return
      message.error((error as Error).message || '注册失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={loginDialogVisible}
      onCancel={() => setLoginDialogVisible(false)}
      title={getTitle()}
      width={480}
      destroyOnHidden
      footer={
        step === 'login' ? (
          <div className="dialog-footer">
            <Button type="link" onClick={() => setStep('choose-role')}>
              还没有账号？去注册
            </Button>
            <div>
              <Button onClick={() => setLoginDialogVisible(false)}>取消</Button>
              <Button type="primary" loading={loading} onClick={handleLogin} style={{ marginLeft: 8 }}>
                登录
              </Button>
            </div>
          </div>
        ) : step === 'register' ? (
          <div className="dialog-footer">
            <Button type="link" onClick={() => setStep('choose-role')}>
              返回选择身份
            </Button>
            <div>
              <Button onClick={() => setLoginDialogVisible(false)}>取消</Button>
              <Button type="primary" loading={loading} onClick={handleRegister} style={{ marginLeft: 8 }}>
                注册
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {step === 'login' && <LoginForm form={loginForm} onCaptchaChange={setCaptchaToken} />}
      {step === 'choose-role' && (
        <RoleSelect
          onSelect={(role) => {
            setSelectedRole(role)
            setStep('register')
          }}
          onBack={() => setStep('login')}
        />
      )}
      {step === 'register' && (
        <RegisterForm
          form={registerForm}
          roleLabel={roleLabelMap[selectedRole]}
          onCaptchaChange={setCaptchaToken}
        />
      )}
    </Modal>
  )
}

export default LoginDialog
