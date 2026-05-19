import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRegister } from '../../hooks/useAPI'
import { useAuthStore } from '../../store/authStore'
import { useToast } from '../../hooks/useToast'
import { registerSchema } from '../../lib/validations'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card'
import { Link } from 'react-router-dom'
import { Loader } from 'lucide-react'

const RegisterPage = () => {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const { success, error: showError } = useToast()
  const registerMutation = useRegister()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data) => {
    try {
      console.log('Attempting registration...')
      const response = await registerMutation.mutateAsync(data)
      console.log('Registration response:', response)
      
      // Backend returns: { access_token, refresh_token, token_type, user }
      const { access_token, refresh_token, user } = response

      if (!access_token || !user) {
        throw new Error('Invalid response from server')
      }

      // Auto-login after successful registration
      setAuth(user, access_token, refresh_token, user.role)
      console.log('Auth state set after registration. User role:', user.role)
      
      success('Account created successfully!')
      
      // Redirect based on role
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
      console.error('Registration error:', err)
      showError(err.response?.data?.detail || err.message || 'Registration failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create Account</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="John Doe"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="your@email.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password')}
              />

              <Input
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">
                Account Type
              </label>
              <select
                className="w-full px-3 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary border-input"
                {...register('role')}
              >
                <option value="user">Customer (Buy Products)</option>
                <option value="seller">Seller (Sell Products)</option>
              </select>
              {errors.role && (
                <p className="mt-1 text-sm text-destructive">{errors.role.message}</p>
              )}
            </div>

            <Button
              className="w-full"

              type="submit"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending && <Loader className="h-4 w-4 mr-2 animate-spin" />}
              Create Account
            </Button>
          </form>

          <div className="mt-4 text-sm text-center text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default RegisterPage
