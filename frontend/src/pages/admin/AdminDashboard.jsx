import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { BarChart3, ShoppingBag, Tag, Settings } from 'lucide-react'
import { useDashboardStats } from '../../hooks/useAPI'
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card'
import { formatCurrency } from '../../lib/utils'
import { Loading } from '../../components/common/Loading'

const AdminDashboard = () => {
  const location = useLocation()
  const { data: statsData, isLoading } = useDashboardStats()
  const stats = statsData?.data || statsData

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: BarChart3 },
    { label: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Categories', path: '/admin/categories', icon: Tag },
    { label: 'Discounts', path: '/admin/discounts', icon: Tag },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ]

  if (isLoading) return <Loading />

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {/* Sidebar */}
      <div className="md:col-span-1">
        <div className="space-y-2 p-4 border border-border rounded-lg">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-foreground'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="md:col-span-3 space-y-6">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-3xl font-bold text-primary">{stats?.total_users || 0}</p>
            </div>
          </Card>
          <Card className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <p className="text-3xl font-bold text-primary">{stats?.total_orders || 0}</p>
            </div>
          </Card>
          <Card className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Products</p>
              <p className="text-3xl font-bold text-primary">{stats?.total_products || 0}</p>
            </div>
          </Card>
          <Card className="p-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Low Stock</p>
              <p className="text-3xl font-bold text-destructive">{stats?.low_stock_products || 0}</p>
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link to="/admin/orders" className="block text-primary hover:underline">
                → View All Orders
              </Link>
              <Link to="/admin/discounts" className="block text-primary hover:underline">
                → Manage Discounts
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AdminDashboard
