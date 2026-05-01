<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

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
</script>

<template>
  <div :class="progressClass" role="progressbar" :aria-valuenow="modelValue" :aria-valuemin="0" :aria-valuemax="max">
    <div
      :class="indicatorClass"
      :style="{ transform: `translateX(-${100 - percentage}%)` }"
    />
    <div
      v-if="displayValue"
      class="absolute inset-0 flex items-center justify-center text-xs font-medium text-primary-foreground"
    >
      {{ displayValue }}
    </div>
  </div>
</template>
