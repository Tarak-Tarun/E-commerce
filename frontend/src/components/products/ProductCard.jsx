import { Link } from 'react-router-dom'
import { ShoppingCart, Heart } from 'lucide-react'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { formatCurrency } from '../../lib/utils'

export const ProductCard = ({ product, onAddToCart }) => {
  return (
    <div className="rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow bg-card">
      <Link to={`/products/${product.id}`} className="block relative overflow-hidden h-48 bg-muted">
        <img
          src={product.image_url || '/placeholder.jpg'}
          alt={product.name}
          className="w-full h-full object-cover hover:scale-110 transition-transform"
        />
        {product.stock <= 10 && product.stock > 0 && (
          <Badge variant="destructive" className="absolute top-2 right-2">
            Low stock
          </Badge>
        )}
        {product.stock === 0 && (
          <Badge variant="outline" className="absolute top-2 right-2">
            Out of stock
          </Badge>
        )}
      </Link>

      <div className="p-4">
        <Link to={`/products/${product.id}`}>
          <h3 className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 mb-1">
            {product.name}
          </h3>
        </Link>

        <p className="text-sm text-muted-foreground mb-3 line-clamp-1">
          {product.category}
        </p>

        <div className="flex items-center justify-between mb-4">
          <span className="text-lg font-bold text-primary">
            {formatCurrency(product.price)}
          </span>
        </div>

        <Button
          className="w-full"
          size="sm"
          onClick={() => onAddToCart?.(product)}
          disabled={product.stock === 0}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Add to Cart
        </Button>
      </div>
    </div>
  )
}
