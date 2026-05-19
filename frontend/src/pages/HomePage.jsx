import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { useProducts, useCategories } from '../hooks/useAPI'
import { useCartStore } from '../store/cartStore'
import { useToast } from '../hooks/useToast'
import { ProductCard } from '../components/products/ProductCard'
import { Loading } from '../components/common/Loading'
import { Zap, TrendingUp, Award } from 'lucide-react'

const HomePage = () => {
  const { success } = useToast()
  const addItem = useCartStore((state) => state.addItem)
  
  const { data: productsData, isLoading: productsLoading } = useProducts({ limit: 6 })
  const { data: categoriesData, isLoading: categoriesLoading } = useCategories()

  const handleAddToCart = (product) => {
    addItem(product, 1)
    success(`${product.name} added to cart!`)
  }

  const products = Array.isArray(productsData) ? productsData : productsData?.data || []
  const categories = Array.isArray(categoriesData) ? categoriesData : categoriesData?.data || []

  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-20 px-6 md:px-12">
        <div className="max-w-2xl">
          <h1 className="text-5xl font-bold mb-4">Welcome to E-Store</h1>
          <p className="text-lg mb-8 opacity-90">
            Discover premium products at unbeatable prices. Fast shipping, secure checkout, and 24/7 support.
          </p>
          <div className="flex gap-4">
            <Link to="/products">
              <Button variant="secondary" size="lg">
                Shop Now
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="text-foreground border-primary-foreground hover:bg-primary-foreground/10">
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 border border-border rounded-lg hover:shadow-lg transition-shadow">
          <Zap className="h-8 w-8 text-primary mb-3" />
          <h3 className="font-semibold text-lg mb-2">Fast Delivery</h3>
          <p className="text-muted-foreground text-sm">
            Get your orders delivered within 2-3 business days
          </p>
        </div>
        <div className="p-6 border border-border rounded-lg hover:shadow-lg transition-shadow">
          <Award className="h-8 w-8 text-primary mb-3" />
          <h3 className="font-semibold text-lg mb-2">Quality Guaranteed</h3>
          <p className="text-muted-foreground text-sm">
            All products are authentic and covered by our warranty
          </p>
        </div>
        <div className="p-6 border border-border rounded-lg hover:shadow-lg transition-shadow">
          <TrendingUp className="h-8 w-8 text-primary mb-3" />
          <h3 className="font-semibold text-lg mb-2">Best Prices</h3>
          <p className="text-muted-foreground text-sm">
            Competitive pricing with regular discounts and offers
          </p>
        </div>
      </div>

      {/* Categories Section */}
      {!categoriesLoading && categories.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 4).map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="p-4 border border-border rounded-lg hover:bg-muted transition-colors text-center"
              >
                <p className="font-medium">{category.name}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Featured Products Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Featured Products</h2>
          <Link to="/products" className="text-primary hover:underline">
            View All →
          </Link>
        </div>
        
        {productsLoading ? (
          <Loading />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </div>

      {/* Newsletter Section */}
      <div className="bg-muted rounded-lg p-12 text-center">
        <h2 className="text-2xl font-bold mb-2">Stay Updated</h2>
        <p className="text-muted-foreground mb-6">
          Subscribe to our newsletter for exclusive deals and updates
        </p>
        <div className="flex gap-2 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            className="flex-1 px-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <Button>Subscribe</Button>
        </div>
      </div>
    </div>
  )
}

export default HomePage
