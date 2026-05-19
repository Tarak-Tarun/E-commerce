import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLogin } from '../../hooks/useAPI'
import { useAuthStore } from '../../store/authStore'
import { useToast } from '../../hooks/useToast'
import { loginSchema } from '../../lib/validations'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { Link } from 'react-router-dom'
import { Loader } from 'lucide-react'

const LoginPage = () => {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const { success, error: showError } = useToast()
  const loginMutation = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data) => {
    try {
      console.log('Attempting login...')
      const response = await loginMutation.mutateAsync(data)
      console.log('Login response:', response)
      
      const { access_token, refresh_token, user } = response

      if (!access_token || !user) {
        throw new Error('Invalid response from server')
      }

      setAuth(user, access_token, refresh_token, user.role)
      console.log('Auth state set. User role:', user.role)
      
      success('Login successful!')
      
      if (user.role === 'seller') {
        console.log('Redirecting to /seller')
        navigate('/seller')
      } else if (user.role === 'admin') {
        console.log('Redirecting to /admin')
        navigate('/admin')
      } else {
        console.log('Redirecting to /')
        navigate('/')
      }
    } catch (err) {
      console.error('Login error:', err)
      showError(err.response?.data?.detail || err.message || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome Back</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="your@email.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button
              className="w-full"
              type="submit"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending && <Loader className="h-4 w-4 mr-2 animate-spin" />}
              Sign In
            </Button>
          </form>

          <div className="text-sm text-center text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary hover:underline">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default LoginPage
