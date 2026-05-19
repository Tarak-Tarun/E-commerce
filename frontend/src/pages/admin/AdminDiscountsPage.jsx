import { useState } from 'react'
import { useDiscounts } from '../../hooks/useAPI'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { discountSchema } from '../../lib/validations'
import { useToast } from '../../hooks/useToast'
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { Loading } from '../../components/common/Loading'
import { formatDate } from '../../lib/utils'
import { Trash2, Plus } from 'lucide-react'

const AdminDiscountsPage = () => {
  const { success, error: showError } = useToast()
  const { data: discountsData, isLoading } = useDiscounts()
  const [showForm, setShowForm] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(discountSchema),
  })

  const discounts = discountsData?.data || []

  const onSubmit = async (data) => {
    try {
      // Would call API here
      success('Discount created!')
      reset()
      setShowForm(false)
    } catch (err) {
      showError('Failed to create discount')
    }
  }

  if (isLoading) return <Loading />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Discounts</h1>
        <Button onClick={() => setShowForm(!showForm)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Discount
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create Discount</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Code"
                placeholder="SAVE20"
                error={errors.code?.message}
                {...register('code')}
              />

              <Input
                label="Discount %"
                type="number"
                min="1"
                max="100"
                error={errors.discount_percent?.message}
                {...register('discount_percent', { valueAsNumber: true })}
              />

              <Input
                label="Max Uses"
                type="number"
                error={errors.max_uses?.message}
                {...register('max_uses', { valueAsNumber: true })}
              />

              <Input
                label="Expiry Date"
                type="date"
                error={errors.expiry_date?.message}
                {...register('expiry_date')}
              />

              <div className="flex gap-2">
                <Button type="submit">Create</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4">
        {discounts.map((discount) => (
          <Card key={discount.id} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-foreground">{discount.code}</h3>
                  <Badge>{discount.discount_percent}% OFF</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Expires: {formatDate(discount.expiry_date)}
                </p>
              </div>
              <Button variant="outline" size="sm">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default AdminDiscountsPage
