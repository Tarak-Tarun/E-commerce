import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

export const Dialog = ({ open, onOpenChange, children }) => {
  if (!open) return null

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50"
        onClick={() => onOpenChange?.(false)}
      />
      <div className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-lg">
        {children}
      </div>
    </>
  )
}

export const DialogHeader = ({ className, ...props }) => (
  <div className={cn('mb-4 flex items-center justify-between', className)} {...props} />
)

export const DialogTitle = ({ className, ...props }) => (
  <h2 className={cn('text-lg font-semibold', className)} {...props} />
)

export const DialogClose = ({ onClick, ...props }) => (
  <button
    onClick={onClick}
    className="rounded-lg hover:bg-muted p-1"
    {...props}
  >
    <X className="h-5 w-5" />
  </button>
)

export const DialogContent = ({ className, ...props }) => (
  <div className={cn('', className)} {...props} />
)
