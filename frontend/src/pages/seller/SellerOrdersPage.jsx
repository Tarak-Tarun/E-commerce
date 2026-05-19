import { useSellerOrders, useUpdateOrderStatus } from '../../hooks/useAPI'
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Loader, Package, Clock, CheckCircle, Truck, XCircle } from 'lucide-react'
import { formatCurrency, formatDate } from '../../lib/utils'
import { useToast } from '../../hooks/useToast'

const SellerOrdersPage = () => {
  const { data: orders, isLoading } = useSellerOrders()
  const { success, error: showError } = useToast()
  const updateStatusMutation = useUpdateOrderStatus()

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id: orderId, status: newStatus })
      success(`Order status updated to ${newStatus}`)
    } catch (err) {
      showError('Failed to update order status')
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />
      case 'processing': return <Package className="h-4 w-4" />
      case 'shipped': return <Truck className="h-4 w-4" />
      case 'delivered': return <CheckCircle className="h-4 w-4" />
      case 'cancelled': return <XCircle className="h-4 w-4" />
      default: return null
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Seller Orders</h1>

      <div className="space-y-4">
        {orders?.map((order) => (
          <Card key={order.id}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">Order #{order.id.slice(0, 8)}</CardTitle>
                  <p className="text-sm text-muted-foreground">{formatDate(order.created_at)}</p>
                </div>
                <Badge variant={order.status === 'delivered' ? 'success' : 'secondary'} className="flex gap-1 items-center">
                  {getStatusIcon(order.status)}
                  <span className="capitalize">{order.status}</span>
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-y py-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm py-1">
                      <span>{item.product.name} x {item.quantity}</span>
                      <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold">Total Share: {formatCurrency(order.total_amount)}</span>
                  <div className="flex gap-2">
                    {order.status === 'pending' && (
                      <Button size="sm" onClick={() => handleStatusUpdate(order.id, 'processing')}>
                        Process
                      </Button>
                    )}
                    {order.status === 'processing' && (
                      <Button size="sm" onClick={() => handleStatusUpdate(order.id, 'shipped')}>
                        Ship
                      </Button>
                    )}
                    {order.status === 'shipped' && (
                      <Button size="sm" onClick={() => handleStatusUpdate(order.id, 'delivered')}>
                        Deliver
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {(!orders || orders.length === 0) && (
          <Card className="p-8 text-center text-muted-foreground">
            No orders found for your products.
          </Card>
        )}
      </div>
    </div>
  )
}

export default SellerOrdersPage
