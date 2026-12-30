// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/progress/Progress.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps } from '@/migration/compat'
const modelValue: any = undefined
const max: any = undefined



export const Progress = ProgressPage
export default function ProgressPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  modelValue?: number
  max?: number
  indicatorClassName?: string
  class?: string
  showValue?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'success' | 'warning' | 'danger'
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  max: 100,
  showValue: false,
  size: 'md',
  variant: 'default',
})

const percentage = computed(() => {
  const value = Math.min(Math.max(props.modelValue, 0), props.max)
  return (value / props.max) * 100
})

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

const progressClass = computed(() =>
  cn(
    'relative w-full overflow-hidden rounded-full bg-secondary',
    sizeClasses[props.size],
    props.class
  )
)

const indicatorClass = computed(() =>
  cn(
    'h-full w-full flex-1 transition-all duration-300 ease-in-out',
    variantClasses[props.variant],
    props.indicatorClassName
  )
)

const displayValue = computed(() => {
  if (props.showValue) {
    return `${Math.round(percentage.value)}%`
  }
  return null
})

    return { __jsx: () => (
<div role={"progressbar"} ariaValuenow={modelValue} ariaValuemin={0} ariaValuemax={max} className={cn("vs-f8h5mq", progressClass.value)}><div className={cn("", indicatorClass.value)} style={[{ transform: `translateX(-${100 - percentage}%)` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
{displayValue.value ? (<div className={"absolute inset-0 flex items-center justify-center text-xs font-medium text-primary-foreground"}>{displayValue.value}</div>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}
