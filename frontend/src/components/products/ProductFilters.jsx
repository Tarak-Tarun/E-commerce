import { useSearchParams } from 'react-router-dom'
import { Sliders, X } from 'lucide-react'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { useState, useEffect, useCallback } from 'react'

export const ProductFilters = ({ categories, onFilterChange }) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  // Local state for inputs to allow debouncing
  const [localSearch, setLocalSearch] = useState(searchParams.get('search') || '')
  const [localMinPrice, setLocalMinPrice] = useState(searchParams.get('min_price') || '')
  const [localMaxPrice, setLocalMaxPrice] = useState(searchParams.get('max_price') || '')

  // Update URL params
  const updateParams = useCallback((newParams) => {
    const params = new URLSearchParams(searchParams)
    Object.entries(newParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, value)
      } else {
        params.delete(key)
      }
    })
    // Reset to page 1 on filter change
    params.delete('page')
    setSearchParams(params)
    onFilterChange?.()
  }, [searchParams, setSearchParams, onFilterChange])

  // Debounce search and price inputs
  useEffect(() => {
    const timer = setTimeout(() => {
      const search = searchParams.get('search') || ''
      const minPrice = searchParams.get('min_price') || ''
      const maxPrice = searchParams.get('max_price') || ''

      if (localSearch !== search || localMinPrice !== minPrice || localMaxPrice !== maxPrice) {
        updateParams({
          search: localSearch,
          min_price: localMinPrice,
          max_price: localMaxPrice
        })
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [localSearch, localMinPrice, localMaxPrice, searchParams, updateParams])

  // Sync local state with URL when reset or changed externally
  useEffect(() => {
    setLocalSearch(searchParams.get('search') || '')
    setLocalMinPrice(searchParams.get('min_price') || '')
    setLocalMaxPrice(searchParams.get('max_price') || '')
  }, [searchParams])

  const handleCategoryChange = (categoryId) => {
    updateParams({ category: categoryId })
  }

  const handleSortChange = (value) => {
    updateParams({ sort: value })
  }

  const handleReset = () => {
    setLocalSearch('')
    setLocalMinPrice('')
    setLocalMaxPrice('')
    setSearchParams({})
    onFilterChange?.()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between md:hidden">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-foreground font-medium"
        >
          <Sliders className="h-5 w-5" />
          Filters
          {(localSearch || searchParams.get('category')) && (
            <span className="w-2 h-2 rounded-full bg-primary" />
          )}
        </button>
        {showFilters && (
          <button onClick={() => setShowFilters(false)}>
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className={`space-y-6 ${!showFilters && 'hidden md:block'}`}>
        {/* Search */}
        <div>
          <label className="block text-sm font-medium mb-2">Search</label>
          <Input
            type="text"
            placeholder="Search products..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium mb-2">Category</label>
          <select
            className="w-full px-3 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={searchParams.get('category') || ''}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div>
          <label className="block text-sm font-medium mb-2">Price Range</label>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              placeholder="Min"
              value={localMinPrice}
              onChange={(e) => setLocalMinPrice(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Max"
              value={localMaxPrice}
              onChange={(e) => setLocalMaxPrice(e.target.value)}
            />
          </div>
        </div>

        {/* Sort */}
        <div>
          <label className="block text-sm font-medium mb-2">Sort By</label>
          <select
            className="w-full px-3 py-2 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={searchParams.get('sort') || ''}
            onChange={(e) => handleSortChange(e.target.value)}
          >
            <option value="">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Reset */}
        <Button
          variant="outline"
          className="w-full"
          onClick={handleReset}
        >
          Reset All Filters
        </Button>
      </div>
    </div>
  )
}
