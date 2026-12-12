import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { encrypt, decrypt } from '@/shared/utils/encryption'
import { userApi } from '@/shared/services/httpClient'
import { DtoUserRole, DtoUserLoginReq, DtoUserRegisterReq, DtoUserChangePWReq } from '@/shared/services/gen/data-contracts'
import type { UserInfo } from '@/shared/types'

interface UserStore {
  // 业务状态 - 需要持久化
  token: string | null
  userInfo: UserInfo | null

  // UI 状态 - 不需要持久化
  loginDialogVisible: boolean
  changePwdDialogVisible: boolean

  // Setter 方法
  setToken: (token: string | null) => void
  setUserInfo: (userInfo: UserInfo | null) => void
  setLoginDialogVisible: (visible: boolean) => void
  setChangePwdDialogVisible: (visible: boolean) => void
  
  // 异步方法
  login: (params: { username: string; password: string; token: string }) => Promise<void>
  register: (params: { username: string; password: string; role: DtoUserRole; token: string }) => Promise<void>
  changePassword: (params: { oldpw: string; newpw: string; token: string }) => Promise<void>
  logout: () => Promise<void>
  
  // 组合方法
  clearAuth: () => void
}

const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      token: null,
      userInfo: null,
      loginDialogVisible: false,
      changePwdDialogVisible: false,

      // Setter
      setToken: (token) => set({ token }),
      setUserInfo: (userInfo) => set({ userInfo }),
      setLoginDialogVisible: (visible) => set({ loginDialogVisible: visible }),
      setChangePwdDialogVisible: (visible) => set({ changePwdDialogVisible: visible }),
      
      // 异步操作
      login: async (params) => {
        const res = await userApi.userLogin(params as DtoUserLoginReq)
        set({
          token: res.AccessToken as string,
          userInfo: { 
            username: params.username, 
            role: res.Role as DtoUserRole, 
            id: 0, 
            avatar: '' 
          },
          loginDialogVisible: false,
        })
      },
      
      register: async (params) => {
        await userApi.userRegister({ Role: params.role, username: params.username, password: params.password, token: params.token } as DtoUserRegisterReq)
      },
      
      changePassword: async (params) => {
        await userApi.userChangePw({ oldpw: params.oldpw, newpw: params.newpw, token: params.token } as DtoUserChangePWReq)
      },
      
      logout: async () => {
        try {
          await userApi.userLogout()
        } catch (e) {
          console.error('Logout API error:', e)
        }
        get().clearAuth()
      },
      
      clearAuth: () => set({
        token: null,
        userInfo: null,
      }),
    }),
    {
      name: 'user-store',
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          try {
            const stored = localStorage.getItem(name)
            if (stored) {
              return JSON.parse(decrypt(stored))
            }
          } catch (e) {
            console.error('Failed to load persisted user state:', e)
          }
          return null
        },
        setItem: (name, value) => {
          try {
            localStorage.setItem(name, encrypt(JSON.stringify(value)))
          } catch (e) {
            console.error('Failed to persist user state:', e)
          }
        },
        removeItem: (name) => {
          localStorage.removeItem(name)
        },
      })),
      partialize: (state) => ({
        token: state.token,
        userInfo: state.userInfo,
      }),
    }
  )
)

export default useUserStore