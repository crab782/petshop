<script setup lang="ts">
import { ref, computed } from 'vue'
import { cn } from '@/lib/utils'

type ButtonType = 'primary' | 'secondary' | 'danger' | 'text'
type ButtonSize = 'small' | 'medium' | 'large'

interface Props {
  type?: ButtonType
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'primary',
  size: 'medium',
  disabled: false,
  loading: false,
  block: false,
})

const emit = defineEmits<{
  (e: 'click', event: MouseEvent | TouchEvent): void
}>()

const isPressed = ref(false)

const sizeClasses = computed(() => {
  const sizes: Record<ButtonSize, string> = {
    small: 'min-h-[44px] px-4 py-2 text-sm',
    medium: 'min-h-[44px] px-6 py-3 text-base',
    large: 'min-h-[48px] px-8 py-4 text-lg',
  }
  return sizes[props.size]
})

const typeClasses = computed(() => {
  if (props.disabled || props.loading) {
    return 'bg-muted text-muted-foreground cursor-not-allowed'
  }

  const types: Record<ButtonType, string> = {
    primary: 'bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70',
    danger: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80',
    text: 'bg-transparent text-foreground hover:bg-accent active:bg-accent/50',
  }
  return types[props.type]
})

const buttonClasses = computed(() =>
  cn(
    'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150',
    'min-w-[44px] min-h-[44px]',
    sizeClasses.value,
    typeClasses.value,
    props.block ? 'w-full' : '',
    isPressed.value && !props.disabled && !props.loading ? 'scale-95' : 'scale-100'
  )
)

const handleTouchStart = () => {
  if (!props.disabled && !props.loading) {
    isPressed.value = true
  }
}

const handleTouchEnd = () => {
  isPressed.value = false
}

const handleClick = (event: MouseEvent | TouchEvent) => {
  if (props.disabled || props.loading) return
  emit('click', event)
}
</script>

<template>
  <button
    :class="buttonClasses"
    :disabled="disabled || loading"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
    @touchcancel="handleTouchEnd"
    @mousedown="handleTouchStart"
    @mouseup="handleTouchEnd"
    @mouseleave="handleTouchEnd"
    @click="handleClick"
  >
    <svg
      v-if="loading"
      class="animate-spin -ml-1 mr-2 h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        class="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="4"
      />
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
    <slot />
  </button>
</template>
