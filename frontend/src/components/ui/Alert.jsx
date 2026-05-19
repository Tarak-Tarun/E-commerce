import { AlertCircle, CheckCircle, InfoIcon, AlertTriangle } from 'lucide-react'
import { cn } from '../../lib/utils'

export const Alert = ({ variant = 'info', title, description, className }) => {
  const variants = {
    success: {
      bg: 'bg-green-50 dark:bg-green-950',
      border: 'border-green-200 dark:border-green-700',
      text: 'text-green-800 dark:text-green-300',
      icon: CheckCircle,
    },
    error: {
      bg: 'bg-red-50 dark:bg-red-950',
      border: 'border-red-200 dark:border-red-700',
      text: 'text-red-800 dark:text-red-300',
      icon: AlertCircle,
    },
    warning: {
      bg: 'bg-yellow-50 dark:bg-yellow-950',
      border: 'border-yellow-200 dark:border-yellow-700',
      text: 'text-yellow-800 dark:text-yellow-300',
      icon: AlertTriangle,
    },
    info: {
      bg: 'bg-blue-50 dark:bg-blue-950',
      border: 'border-blue-200 dark:border-blue-700',
      text: 'text-blue-800 dark:text-blue-300',
      icon: InfoIcon,
    },
  }

  const config = variants[variant]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'rounded-lg border p-4 flex gap-3',
        config.bg,
        config.border,
        config.text,
        className
      )}
    >
      <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {description && <p className="text-sm">{description}</p>}
      </div>
    </div>
  )
}
