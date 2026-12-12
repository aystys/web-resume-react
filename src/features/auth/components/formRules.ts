import type { FormRule } from 'antd'

export const usernameRules: FormRule[] = [
  { required: true, message: '请输入用户名' },
  { pattern: /^[A-Za-z][A-Za-z0-9_]{5,19}$/, message: '字母开头，6-20位字母、数字、下划线' },
]

export const passwordRules: FormRule[] = [
  { required: true, message: '请输入密码' },
  { min: 6, max: 20, message: '密码长度 6-20 位' },
]
