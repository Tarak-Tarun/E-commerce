import { Trash2, Plus, Minus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/common/EmptyState'
import { formatCurrency } from '../lib/utils'

const CartPage = () => {
  const items = useCartStore((state) => state.items)
  const total = useCartStore((state) => state.total)
  const updateQuantity = useCartStore((state) => state.updateItemQuantity)
  const removeItem = useCartStore((state) => state.removeItem)

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your Cart is Empty"
        description="Add some products to get started"
        action={<Link to="/products"><Button>Continue Shopping</Button></Link>}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Cart Items */}
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-3xl font-bold mb-6">Shopping Cart</h1>
        {items.map((item) => (
          <Card key={item.product_id} className="flex items-center gap-4 p-4">
            <img
              src={item.image_url || '/placeholder.jpg'}
              alt={item.name}
              className="w-24 h-24 object-cover rounded"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">{item.name}</h3>
              <p className="text-muted-foreground text-sm">{formatCurrency(item.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                className="p-1 hover:bg-muted rounded"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => updateQuantity(item.product_id, parseInt(e.target.value) || 1)}
                className="w-12 px-2 py-1 border rounded text-center"
              />
              <button
                onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                className="p-1 hover:bg-muted rounded"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatCurrency(item.price * item.quantity)}</p>
            </div>
            <button
              onClick={() => removeItem(item.product_id)}
              className="p-2 hover:bg-destructive/10 text-destructive rounded"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </Card>
        ))}
      </div>

      {/* Order Summary */}
      <div>
        <Card className="sticky top-24 space-y-4">
          <h2 className="text-xl font-bold">Order Summary</h2>
          
          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatCurrency(total * 0.1)}</span>
            </div>
          </div>

          <div className="border-t border-border pt-4 flex justify-between font-bold text-lg">
            <span>Total</span>
            <span className="text-primary">{formatCurrency(total * 1.1)}</span>
          </div>

          <Link to="/checkout" className="w-full">
            <Button className="w-full" size="lg">
              Proceed to Checkout
            </Button>
          </Link>

          <Link to="/products" className="w-full">
            <Button variant="outline" className="w-full">
              Continue Shopping
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  )
}

export default CartPage
