export const Skeleton = ({ className = '' }) => {
  return <div className={`bg-muted rounded animate-pulse ${className}`} />
}

export const ProductSkeleton = () => (
  <div className="rounded-lg border border-border p-4 space-y-3">
    <Skeleton className="h-48 w-full rounded" />
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-4 w-1/2" />
    <Skeleton className="h-8 w-full" />
  </div>
)

export const CardSkeleton = () => (
  <div className="rounded-lg border border-border p-6 space-y-4">
    <Skeleton className="h-6 w-2/3" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-8 w-1/4" />
  </div>
)
