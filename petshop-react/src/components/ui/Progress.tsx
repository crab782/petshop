import * as React from 'react'
import { cn } from '@/lib/utils'

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
  modelValue?: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'success' | 'warning' | 'danger'
  showValue?: boolean
  indicatorClassName?: string
  color?: string
}

const sizeClasses = {
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-4',
}

const variantClasses = {
  default: 'bg-primary',
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  danger: 'bg-red-500',
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value,
      modelValue,
      max = 100,
      size = 'md',
      variant = 'default',
      showValue = false,
      indicatorClassName,
      color,
      className,
      ...props
    },
    ref
  ) => {
    const rawValue = value ?? modelValue ?? 0
    const safeMax = max > 0 ? max : 100
    const clampedValue = Math.min(Math.max(rawValue, 0), safeMax)
    const percentage = (clampedValue / safeMax) * 100

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className={cn('relative w-full overflow-hidden rounded-full bg-secondary', sizeClasses[size], className)}
        {...props}
      >
        <div
          className={cn(
            'h-full w-full flex-1 transition-all duration-300 ease-in-out',
            variantClasses[variant],
            indicatorClassName
          )}
          style={{
            transform: `translateX(-${100 - percentage}%)`,
            ...(color ? { backgroundColor: color } : {})
          }}
        />
        {showValue && (
          <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-primary-foreground">
            {`${Math.round(percentage)}%`}
          </div>
        )}
      </div>
    )
  }
)
Progress.displayName = 'Progress'

export { Progress }
