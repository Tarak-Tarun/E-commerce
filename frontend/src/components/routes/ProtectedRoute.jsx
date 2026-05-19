import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { Loading } from '../common/Loading'

export const ProtectedRoute = ({ children, requiredRole = null }) => {
  const navigate = useNavigate()
  const { isAuthenticated, role, isInitialized } = useAuthStore()

  useEffect(() => {
    if (isInitialized) {
      if (!isAuthenticated) {
        navigate('/login')
      } else if (requiredRole && role !== requiredRole) {
        navigate('/')
      }
    }
  }, [isAuthenticated, role, isInitialized, navigate, requiredRole])

  if (!isInitialized || !isAuthenticated || (requiredRole && role !== requiredRole)) {
    return <Loading fullscreen />
  }

  return children
}
