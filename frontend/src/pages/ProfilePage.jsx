import { useState } from 'react'
import { useCurrentUser } from '../hooks/useAPI'
import { useAuthStore } from '../store/authStore'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { profileSchema } from '../lib/validations'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Loading } from '../components/common/Loading'
import { useToast } from '../hooks/useToast'

const ProfilePage = () => {
  const { user } = useAuthStore()
  const { success } = useToast()
  const { data: userData, isLoading } = useCurrentUser()
  // Backend returns user directly, not wrapped in data
  const currentUser = userData || user

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    // react-hook-form will treat undefined defaultValues as an error.
    defaultValues: currentUser ?? { name: '', email: '', phone: '' },
  })

  const onSubmit = async (data) => {
    // Would call API here
    success('Profile updated successfully!')
  }

  if (isLoading) return <Loading />

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">My Profile</h1>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Name"
              type="text"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email"
              type="email"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Phone"
              type="tel"
              error={errors.phone?.message}
              {...register('phone')}
            />

            <Button type="submit">Save Changes</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Type</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg font-semibold capitalize">{currentUser?.role}</p>
          <p className="text-sm text-muted-foreground mt-2">
            Account created on {new Date(currentUser?.created_at).toLocaleDateString()}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfilePage
