import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../../hooks/useAPI'
import { useToast } from '../../hooks/useToast'
import { Card, CardContent } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Dialog, DialogHeader, DialogTitle, DialogContent, DialogClose } from '../../components/ui/Dialog'
import { Trash2, Edit, Plus, Loader } from 'lucide-react'
import { Loading } from '../../components/common/Loading'

const categorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters'),
})

const AdminCategoriesPage = () => {
  const { success, error: showError } = useToast()
  const [showDialog, setShowDialog] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  
  const { data: categoriesData, isLoading } = useCategories()
  const categories = Array.isArray(categoriesData) ? categoriesData : categoriesData?.data || []

  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory()
  const deleteMutation = useDeleteCategory()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
  })

  if (isLoading) return <Loading />

  const onSubmit = async (data) => {
    try {
      if (selectedCategory) {
        await updateMutation.mutateAsync({ id: selectedCategory.id, data })
        success('Category updated!')
      } else {
        await createMutation.mutateAsync(data)
        success('Category created!')
      }
      reset()
      setShowDialog(false)
      setSelectedCategory(null)
    } catch (err) {
      showError('Operation failed')
    }
  }

  const handleEdit = (category) => {
    setSelectedCategory(category)
    reset(category)
    setShowDialog(true)
  }

  const handleDelete = async (categoryId) => {
    if (confirm('Are you sure?')) {
      try {
        await deleteMutation.mutateAsync(categoryId)
        success('Category deleted!')
      } catch (err) {
        showError('Failed to delete category')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Category Management</h1>
        <Button
          onClick={() => {
            setSelectedCategory(null)
            reset()
            setShowDialog(true)
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Button>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedCategory ? 'Edit' : 'Add'} Category</DialogTitle>
            <DialogClose onClick={() => setShowDialog(false)} />
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Name"
              error={errors.name?.message}
              {...register('name')}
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => (
          <Card key={category.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <h3 className="font-semibold text-foreground">{category.name}</h3>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(category)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(category.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {categories.length === 0 && (
        <Card className="p-8 text-center text-muted-foreground">
          No categories found.
        </Card>
      )}
    </div>
  )
}

export default AdminCategoriesPage
