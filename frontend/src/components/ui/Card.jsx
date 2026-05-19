import { cn } from '../../lib/utils'

export const Card = ({ className, ...props }) => (
  <div
    className={cn(
      'rounded-lg border border-border bg-card p-6 shadow-sm',
      className
    )}
    {...props}
  />
)

export const CardHeader = ({ className, ...props }) => (
  <div className={cn('mb-4', className)} {...props} />
)

export const CardTitle = ({ className, ...props }) => (
  <h2 className={cn('text-2xl font-bold', className)} {...props} />
)

export const CardContent = ({ className, ...props }) => (
  <div className={cn('', className)} {...props} />
)

export const CardFooter = ({ className, ...props }) => (
  <div className={cn('mt-6 flex justify-end gap-3', className)} {...props} />
)
