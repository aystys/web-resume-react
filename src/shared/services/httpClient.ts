import { HttpClient } from './gen/http-client'
import { DtoErrno } from './gen/data-contracts'
import { Resume } from './gen/Resume'
import { Job } from './gen/Job'
import { User } from './gen/User'
import { Captcha } from './gen/Captcha'
import { Interview } from './gen/Interview'
import { AxiosError } from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'
import { message } from 'antd'
import useUserStore from '@/store/userStore'

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

const httpClient = new HttpClient({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 5000,
  withCredentials: true,
})

const instance = httpClient.instance

let isRefreshing = false
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let failedQueue: Array<{ resolve: (value?: any) => void; reject: (reason?: any) => void }> = []

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

instance.interceptors.request.use(
  (config) => {
    const token = useUserStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

instance.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.Code !== 0) {
      console.log(`请求 ${response.config.url} 失败:`, res)
      message.error(res.Msg || `系统异常 (${res.Code})`)
      return Promise.reject(new Error(res.Msg || `业务错误 code=${res.Code}`))
    }
    console.log(`请求 ${response.config.url} 成功:`, res)
    response.data = res.Data
    return response
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomAxiosRequestConfig
    const status = error.response?.status
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const responseData = error.response?.data as any

    if (status === 401) {
      const errCode = responseData?.Code

      if (originalRequest.url?.includes('/user/refresh')) {
        console.log('refresh.token 无效, 清空本地状态并弹出登录弹窗')
        useUserStore.getState().clearAuth()
        useUserStore.getState().setLoginDialogVisible(true)
        return Promise.reject(error)
      }

      if (errCode === DtoErrno.ErrAuthRefresh) {
        if (originalRequest._retry) {
          console.log('超过重试次数, 登出')
          useUserStore.getState().clearAuth()
          useUserStore.getState().setLoginDialogVisible(true)
          return Promise.reject(error)
        }

        if (!isRefreshing) {
          isRefreshing = true
          originalRequest._retry = true

          try {
            console.log('访问/user/refresh')
            const { data } = await instance.post<{ AccessToken: string }>('/user/refresh')
            console.log('/user/refresh成功返回')
            const newToken = data.AccessToken

            useUserStore.getState().setToken(newToken)
            processQueue(null, newToken)

            originalRequest.headers.Authorization = `Bearer ${newToken}`
            return instance(originalRequest)
          } catch (refreshError) {
            processQueue(refreshError as Error, null)
            console.log('刷新token失败', (refreshError as Error).message)
            useUserStore.getState().clearAuth()
            useUserStore.getState().setLoginDialogVisible(true)
            return Promise.reject(refreshError)
          } finally {
            isRefreshing = false
          }
        } else {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject })
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`
              return instance(originalRequest)
            })
            .catch((err) => Promise.reject(err))
        }
      } else {
        message.error(`登录已过期，请重新登录，errCode=${errCode}`)
        useUserStore.getState().clearAuth()
        useUserStore.getState().setLoginDialogVisible(true)
        return Promise.reject(error)
      }
    }

    if (status === 403) {
      message.error('没有权限访问该资源')
      return Promise.reject(error)
    }

    if (status && status >= 500) {
      message.error('服务器开小差了，请稍后再试')
      return Promise.reject(error)
    }

    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      message.error('请求超时，请检查网络')
    } else if (!error.response) {
      message.error('网络异常，请检查连接')
    } else {
      message.error(error.message || '请求失败')
    }

    return Promise.reject(error)
  }
)

export const resumeApi = new Resume(httpClient)
export const jobApi = new Job(httpClient)
export const userApi = new User(httpClient)
export const captchaApi = new Captcha(httpClient)
export const interviewApi = new Interview(httpClient)

export { instance as axiosInstance }