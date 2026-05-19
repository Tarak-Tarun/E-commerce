import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCreateOrder, useApplyDiscount } from '../hooks/useAPI'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { useToast } from '../hooks/useToast'
import { orderSchema } from '../lib/validations'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import { Alert } from '../components/ui/Alert'
import { formatCurrency } from '../lib/utils'
import { Loader } from 'lucide-react'

const CheckoutPage = () => {
  const navigate = useNavigate()
  const { success, error: showError } = useToast()
  const items = useCartStore((state) => state.items)
  const total = useCartStore((state) => state.total)
  const applyDiscount = useCartStore((state) => state.applyDiscount)
  const getTotalWithDiscount = useCartStore((state) => state.getTotalWithDiscount)
  const clearCart = useCartStore((state) => state.clearCart)
  const { user } = useAuthStore()

  const [discountCode, setDiscountCode] = useState('')
  const [discountApplied, setDiscountApplied] = useState(false)

  const createOrderMutation = useCreateOrder()
  const applyDiscountMutation = useApplyDiscount()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(orderSchema),
  })

  if (items.length === 0) {
    return (
      <Alert
        variant="error"
        title="Cart is Empty"
        description="Please add items to your cart before checkout"
      />
    )
  }

  const handleApplyDiscount = async () => {
    try {
      const response = await applyDiscountMutation.mutateAsync(discountCode)
      const discount = response.data
      applyDiscount(discount)
      setDiscountApplied(true)
      success('Discount applied successfully!')
    } catch (err) {
      showError(err.response?.data?.detail || 'Invalid discount code')
    }
  }

  const onSubmit = async (data) => {
    try {
      const orderData = {
        ...data,
        items: items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price,
        })),
      }

      const response = await createOrderMutation.mutateAsync(orderData)
      success('Order created successfully!')
      clearCart()
      navigate(`/orders/${response.data.id}`)
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to create order')
    }
  }

  const finalTotal = getTotalWithDiscount()

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Street"
                    placeholder="123 Main St"
                    error={errors.shipping_address?.street?.message}
                    {...register('shipping_address.street')}
                  />
                  <Input
                    label="City"
                    placeholder="City"
                    error={errors.shipping_address?.city?.message}
                    {...register('shipping_address.city')}
                  />
                  <Input
                    label="State"
                    placeholder="State"
                    error={errors.shipping_address?.state?.message}
                    {...register('shipping_address.state')}
                  />
                  <Input
                    label="Zip Code"
                    placeholder="Zip Code"
                    error={errors.shipping_address?.zipcode?.message}
                    {...register('shipping_address.zipcode')}
                  />
                  <Input
                    label="Country"
                    placeholder="Country"
                    error={errors.shipping_address?.country?.message}
                    {...register('shipping_address.country')}
                  />
                </div>

                <Input
                  label="Order Notes (Optional)"
                  placeholder="Order Notes"
                  {...register('notes')}
                />

                <Button type="submit" className="w-full" disabled={createOrderMutation.isPending}>
                  {createOrderMutation.isPending && <Loader className="h-4 w-4 mr-2 animate-spin" />}
                  Place Order (COD)
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div>
          <Card className="sticky top-24 space-y-4">
            <h2 className="text-xl font-bold">Order Summary</h2>

            <div className="space-y-2 border-t border-border pt-4">
              {items.map((item) => (
                <div key={item.product_id} className="flex justify-between text-sm">
                  <span>{item.name} x{item.quantity}</span>
                  <span>{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              {discountApplied && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatCurrency(total - finalTotal)}</span>
                </div>
              )}
            </div>

            <div className="border-t border-border pt-4 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(finalTotal)}</span>
            </div>

            {/* Discount Code */}
            <div className="border-t border-border pt-4 space-y-2">
              <label className="text-sm font-medium">Discount Code</label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter code"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                />
                <Button
                  variant="outline"
                  onClick={handleApplyDiscount}
                  disabled={applyDiscountMutation.isPending}
                >
                  Apply
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
