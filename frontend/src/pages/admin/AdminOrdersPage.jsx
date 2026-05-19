import { useState } from 'react'
import { useAdminOrders, useUpdateOrderStatus } from '../../hooks/useAPI'
import { useToast } from '../../hooks/useToast'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Loading } from '../../components/common/Loading'
import { formatCurrency, formatDate, getStatusColor } from '../../lib/utils'

const AdminOrdersPage = () => {
  const { success, error: showError } = useToast()
  const { data: ordersData, isLoading } = useAdminOrders()
  const updateStatusMutation = useUpdateOrderStatus()
  const [selectedOrder, setSelectedOrder] = useState(null)

  const orders = Array.isArray(ordersData) ? ordersData : ordersData?.data || []

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id: orderId, status: newStatus })
      success('Order status updated!')
    } catch (err) {
      showError('Failed to update order status')
    }
  }

  if (isLoading) return <Loading />

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Orders Management</h1>

      <div className="grid grid-cols-1 gap-4">
        {orders.map((order) => (
          <Card key={order.id} className="p-4">
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-foreground">Order #{order.id}</h3>
                  <p className="text-sm text-muted-foreground">
                    Customer: {order.user?.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(order.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={getStatusColor(order.status)}>
                    {order.status}
                  </Badge>
                  <p className="font-bold">{formatCurrency(order.total)}</p>
                </div>
              </div>

              {selectedOrder === order.id && (
                <div className="border-t border-border pt-4">
                  <p className="text-sm font-medium mb-3">Update Status</p>
                  <div className="flex flex-wrap gap-2">
                    {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(
                      (status) => (
                        <Button
                          key={status}
                          variant={order.status === status ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => handleStatusChange(order.id, status)}
                          disabled={updateStatusMutation.isPending}
                        >
                          {status}
                        </Button>
                      )
                    )}
                  </div>
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setSelectedOrder(selectedOrder === order.id ? null : order.id)
                }
              >
                {selectedOrder === order.id ? 'Hide' : 'Update Status'}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default AdminOrdersPage
