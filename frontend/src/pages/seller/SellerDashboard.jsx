import { useState } from 'react'
import { Link, Routes, Route } from 'react-router-dom'
import { BarChart3, ShoppingBag, Plus, Loader } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { useSellerStats } from '../../hooks/useAPI'

const SellerDashboard = () => {
  const { data: stats, isLoading } = useSellerStats()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Seller Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Total Products</p>
            <p className="text-3xl font-bold text-primary">{stats?.total_products || 0}</p>
          </div>
        </Card>
        <Card className="p-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Total Sales</p>
            <p className="text-3xl font-bold text-primary">${stats?.total_sales?.toFixed(2) || '0.00'}</p>
          </div>
        </Card>
        <Card className="p-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Total Orders</p>
            <p className="text-3xl font-bold text-primary">{stats?.total_orders || 0}</p>
          </div>
        </Card>
      </div>

      {stats?.low_stock_products?.length > 0 && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-md">
          <p className="font-semibold">Low Stock Warning!</p>
          <p className="text-sm">You have {stats.low_stock_products.length} products with stock below 5 units.</p>
        </div>
      )}

      {/* Quick Links */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Link to="/seller/products">
              <Button>
                <ShoppingBag className="h-4 w-4 mr-2" />
                Manage Products
              </Button>
            </Link>
            <Link to="/seller/orders">
              <Button variant="outline">
                <BarChart3 className="h-4 w-4 mr-2" />
                View Orders
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default SellerDashboard
