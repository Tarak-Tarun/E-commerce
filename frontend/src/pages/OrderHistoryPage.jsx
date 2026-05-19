import { Link } from 'react-router-dom'
import { useOrders } from '../hooks/useAPI'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/common/EmptyState'
import { Loading } from '../components/common/Loading'
import { formatCurrency, formatDate, getStatusColor } from '../lib/utils'
import { Button } from '../components/ui/Button'

const OrderHistoryPage = () => {
  const { data: ordersData, isLoading } = useOrders()
  const orders = Array.isArray(ordersData) ? ordersData : ordersData?.data || []

  if (isLoading) return <Loading />

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No Orders Yet"
        description="Start shopping to create your first order"
        action={<Link to="/products"><Button>Shop Now</Button></Link>}
      />
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Order History</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id} className="p-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <h3 className="font-semibold text-foreground">Order #{order.id}</h3>
                  <Badge className={getStatusColor(order.status)}>
                    {order.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  {formatDate(order.created_at)}
                </p>
                <p className="text-sm font-medium">
                  {order.items?.length || 0} item(s) - {formatCurrency(order.total)}
                </p>
              </div>
              <Link to={`/orders/${order.id}`}>
                <Button variant="outline" size="sm">
                  View Details
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default OrderHistoryPage
