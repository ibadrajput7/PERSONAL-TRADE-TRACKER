import { Loader2Icon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface SpinnerProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

function Spinner({ className, size = 'md' }: SpinnerProps) {
  const sizeMap = {
    sm: 'size-3',
    md: 'size-4',
    lg: 'size-8',
  }

  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn(sizeMap[size], 'animate-spin', className)}
    />
  )
}

export { Spinner }
