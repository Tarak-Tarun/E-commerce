import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { productSchema } from '../../lib/validations'
import { useToast } from '../../hooks/useToast'
import { useCreateProduct, useUpdateProduct, useDeleteProduct, useSellerProducts, useCategories } from '../../hooks/useAPI'
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { Dialog, DialogHeader, DialogTitle, DialogContent, DialogClose } from '../../components/ui/Dialog'
import { Trash2, Edit, Plus, Loader } from 'lucide-react'
import { formatCurrency } from '../../lib/utils'

const SellerProductsPage = () => {
  const { success, error: showError } = useToast()
  const [showDialog, setShowDialog] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  
  const { data: productsData, isLoading } = useSellerProducts()
  const { data: categoriesData } = useCategories()
  
  const products = Array.isArray(productsData) ? productsData : productsData?.data || []
  const categories = Array.isArray(categoriesData) ? categoriesData : categoriesData?.data || []

  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()
  const deleteMutation = useDeleteProduct()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const onSubmit = async (formData) => {
    try {
      // Map category (from form) to category_id (for API)
      const { category, ...rest } = formData
      const payload = {
        ...rest,
        category_id: category || null
      }

      if (selectedProduct) {
        await updateMutation.mutateAsync({ id: selectedProduct.id, data: payload })
        success('Product updated!')
      } else {
        await createMutation.mutateAsync(payload)
        success('Product created!')
      }
      reset()
      setShowDialog(false)
      setSelectedProduct(null)
    } catch (err) {
      showError('Operation failed')
    }
  }

  const handleEdit = (product) => {
    setSelectedProduct(product)
    reset({
      ...product,
      category: product.category_id || ''
    })
    setShowDialog(true)
  }

  const handleDelete = async (productId) => {
    if (confirm('Are you sure?')) {
      try {
        await deleteMutation.mutateAsync(productId)
        success('Product deleted!')
      } catch (err) {
        showError('Failed to delete product')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Products</h1>
        <Button
          onClick={() => {
            setSelectedProduct(null)
            reset()
            setShowDialog(true)
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Product Form Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedProduct ? 'Edit' : 'Add'} Product</DialogTitle>
            <DialogClose onClick={() => setShowDialog(false)} />
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Name"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Description"
              error={errors.description?.message}
              {...register('description')}
            />

            <Input
              label="Price"
              type="number"
              error={errors.price?.message}
              {...register('price', { valueAsNumber: true })}
            />

            <Input
              label="Stock"
              type="number"
              error={errors.stock?.message}
              {...register('stock', { valueAsNumber: true })}
            />

            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <select
                className={`w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary ${
                  errors.category ? 'border-destructive' : 'border-input'
                }`}
                {...register('category')}
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-xs text-destructive mt-1">{errors.category.message}</p>
              )}
            </div>

            <Input
              label="Image URL"
              error={errors.image_url?.message}
              {...register('image_url')}
            />

            <div className="flex gap-2">
              <Button type="submit">Save</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDialog(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map((product) => (
          <Card key={product.id}>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-foreground">{product.name}</h3>
                  <p className="text-sm text-muted-foreground">{product.description}</p>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-bold text-primary">{formatCurrency(product.price)}</p>
                    <Badge>{product.stock} in stock</Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(product)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {products.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">No products yet</p>
          <Button
            onClick={() => {
              setSelectedProduct(null)
              reset()
              setShowDialog(true)
            }}
          >
            Add Your First Product
          </Button>
        </Card>
      )}
    </div>
  )
}

export default SellerProductsPage
