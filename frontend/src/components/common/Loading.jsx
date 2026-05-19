import { Loader } from 'lucide-react'

export const Loading = ({ fullscreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader className="h-8 w-8 text-primary animate-spin" />
      <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
    </div>
  )

  if (fullscreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background/50 z-50">
        {content}
      </div>
    )
  }

  return content
}
