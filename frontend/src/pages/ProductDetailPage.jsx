import { Loader, ArrowLeft } from 'lucide-react'
import { useParams, useNavigate } from 'react-router-dom'
import { useProduct } from '../hooks/useAPI'

import { useCartStore } from '../store/cartStore'

import { useToast } from '../hooks/useToast'

import { Button } from '../components/ui/Button'

import { Card } from '../components/ui/Card'

import { Badge } from '../components/ui/Badge'

import { Alert } from '../components/ui/Alert'

import { formatCurrency } from '../lib/utils'

import { useState } from 'react'

const ProductDetailPage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { success, error: showError } = useToast()
  const addItem = useCartStore((state) => state.addItem)
  const [quantity, setQuantity] = useState(1)

  const { data: productData, isLoading, error } = useProduct(id)
  const product = productData?.data

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !product) {
    return (
      <Alert
        variant="error"
        title="Product Not Found"
        description="The product you're looking for doesn't exist."
      />
    )
  }

  const handleAddToCart = () => {
    if (quantity > 0) {
      addItem(product, quantity)
      success(`${product.name} added to cart!`)
      setQuantity(1)
    }
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/products')}
        className="flex items-center gap-2 text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Product image */}
        <div className="relative overflow-hidden rounded-lg bg-muted aspect-square">
          <img
            src={product.image_url || '/placeholder.jpg'}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 mb-4">
              <Badge>{product.category}</Badge>
              {product.stock > 10 && <Badge variant="secondary">In Stock</Badge>}
              {product.stock <= 10 && product.stock > 0 && (
                <Badge variant="destructive">Low Stock</Badge>
              )}
              {product.stock === 0 && <Badge variant="outline">Out of Stock</Badge>}
            </div>
          </div>

          <Card>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Price</p>
                <p className="text-4xl font-bold text-primary">
                  {formatCurrency(product.price)}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-1">Stock Available</p>
                <p className="text-xl font-semibold">{product.stock} units</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Quantity</p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={product.stock === 0}
                    className="px-3 py-1 border rounded hover:bg-muted disabled:opacity-50"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={product.stock}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.min(product.stock, Math.max(1, parseInt(e.target.value) || 1)))
                    }
                    className="w-16 px-2 py-1 border rounded text-center"
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={product.stock === 0}
                    className="px-3 py-1 border rounded hover:bg-muted disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                Add to Cart
              </Button>
            </div>
          </Card>

          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Description</h3>
            <p className="text-muted-foreground">{product.description}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage
