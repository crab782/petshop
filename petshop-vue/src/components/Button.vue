<script setup lang="ts">
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type ButtonType = 'primary' | 'secondary' | 'outline' | 'text'
type ButtonSize = 'small' | 'medium' | 'large'

interface Props {
  type?: ButtonType
  size?: ButtonSize
  round?: boolean
  fullWidth?: boolean
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'primary',
  size: 'medium',
  round: false,
  fullWidth: false,
  loading: false,
  disabled: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const handleClick = (event: MouseEvent) => {
  if (!props.loading && !props.disabled) {
    emit('click', event)
  }
}

const variantMap: Record<ButtonType, 'default' | 'secondary' | 'outline' | 'ghost'> = {
  primary: 'default',
  secondary: 'secondary',
  outline: 'outline',
  text: 'ghost',
}

const sizeMap: Record<ButtonSize, 'sm' | 'default' | 'lg'> = {
  small: 'sm',
  medium: 'default',
  large: 'lg',
}

const customClasses = computed(() =>
  cn(
    {
      'rounded-full': props.round,
      'w-full': props.fullWidth,
    },
    props.type === 'primary' && 'bg-green-600 text-white hover:bg-green-700',
    props.type === 'secondary' && 'bg-orange-500 text-white hover:bg-orange-600',
    props.type === 'outline' && 'border-green-600 text-green-600 hover:bg-green-600 hover:text-white',
    props.type === 'text' && 'text-green-600 hover:bg-green-50'
  )
)
</script>

<template>
  <Button
    :variant="variantMap[type]"
    :size="sizeMap[size]"
    :disabled="disabled || loading"
    :loading="loading"
    :class="customClasses"
    @click="handleClick"
  >
    <slot />
  </Button>
</template>
