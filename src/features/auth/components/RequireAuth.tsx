import { ReactNode, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import useUserStore from '@/store/userStore'
import { DtoUserRole } from '@/shared/services/gen/data-contracts'

interface RequireAuthProps {
  children: ReactNode
  roles?: string[]
}

const RequireAuth = ({ children, roles }: RequireAuthProps) => {
  const { token, userInfo, setLoginDialogVisible } = useUserStore()

  useEffect(() => {
    if (!token) {
      setLoginDialogVisible(true)
    }
  }, [token, setLoginDialogVisible])

  const userRole = userInfo?.role === DtoUserRole.HR ? 'HR' : 
                   userInfo?.role === DtoUserRole.Seeker ? 'SEEKER' : null

  if (!token) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '200px',
        fontSize: '16px',
        color: '#666'
      }}>
        请先登录...
      </div>
    )
  }

  if (roles && roles.length > 0) {
    if (!userRole || !roles.includes(userRole)) {
      return <Navigate to="/403" replace />
    }
  }

  return <>{children}</>
}

export default RequireAuth