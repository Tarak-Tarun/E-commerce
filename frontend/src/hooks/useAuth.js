import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'

export const useRequireAuth = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    }
  }, [isAuthenticated, navigate])

  return isAuthenticated
}

export const useRequireRole = (allowedRoles) => {
  const navigate = useNavigate()
  const { role, isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    } else if (!allowedRoles.includes(role)) {
      navigate('/')
    }
  }, [role, isAuthenticated, navigate, allowedRoles])

  return isAuthenticated && allowedRoles.includes(role)
}
