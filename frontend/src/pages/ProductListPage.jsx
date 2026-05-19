import { useState } from 'react'
import { useProducts, useCategories } from '../hooks/useAPI'

import { useCartStore } from '../store/cartStore'

import { useToast } from '../hooks/useToast'


import { ProductCard } from '../components/products/ProductCard'

import { ProductFilters } from '../components/products/ProductFilters'

import { Loading } from '../components/common/Loading'

import { EmptyState } from '../components/common/EmptyState'


import { Button } from '../components/ui/Button'

import { useSearchParams } from 'react-router-dom'

const ProductListPage = () => {
  const [searchParams] = useSearchParams()
  const { success, error: showError } = useToast()
  const addItem = useCartStore((state) => state.addItem)

  const params = {
    page: searchParams.get('page') || 1,
    limit: 12,
    search: searchParams.get('search'),
    category: searchParams.get('category'),
    min_price: searchParams.get('min_price'),
    max_price: searchParams.get('max_price'),
    sort: searchParams.get('sort'),
  }

  const { data: productsData, isLoading: productsLoading } = useProducts(params)
  const { data: categoriesData, isLoading: categoriesLoading } = useCategories()

  const handleAddToCart = (product) => {
    addItem(product, 1)
    success(`${product.name} added to cart!`)
  }

  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams)
    newParams.set('page', newPage)
    setSearchParams(newParams)
  }

  if (productsLoading || categoriesLoading) {
    return <Loading />
  }

  const products = Array.isArray(productsData) ? productsData : productsData?.data || []
  const categories = Array.isArray(categoriesData) ? categoriesData : categoriesData?.data || []

  // Simple pagination logic for now
  const currentPage = parseInt(params.page)

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {/* Sidebar filters */}
      <div className="md:col-span-1">
        <ProductFilters categories={categories} />
      </div>

      {/* Products grid */}
      <div className="md:col-span-3">
        {products.length === 0 ? (
          <EmptyState
            title="No Products Found"
            description="Try adjusting your filters or search terms"
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8 flex justify-center gap-2">
              <Button
                variant="outline"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                Previous
              </Button>
              <Button variant="default">{currentPage}</Button>
              <Button
                variant="outline"
                disabled={products.length < params.limit}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Next
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default ProductListPage
