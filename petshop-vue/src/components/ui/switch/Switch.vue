<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  modelValue?: boolean
  disabled?: boolean
  size?: 'default' | 'small' | 'large'
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  disabled: false,
  size: 'default'
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'change': [value: boolean]
}>()

const isChecked = computed(() => props.modelValue)

const sizeClasses = {
  default: 'w-11 h-6',
  small: 'w-9 h-5',
  large: 'w-14 h-8'
}

const thumbSizeClasses = {
  default: 'w-5 h-5',
  small: 'w-4 h-4',
  large: 'w-7 h-7'
}

const translateClasses = {
  default: 'translate-x-5',
  small: 'translate-x-4',
  large: 'translate-x-6'
}

const handleClick = () => {
  if (props.disabled) return
  const newValue = !props.modelValue
  emit('update:modelValue', newValue)
  emit('change', newValue)
}

const computedClass = computed(() =>
  cn(
    'peer inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    sizeClasses[props.size],
    isChecked.value ? 'bg-primary' : 'bg-input',
    props.disabled && 'cursor-not-allowed opacity-50',
    props.class
  )
)

const computedThumbClass = computed(() =>
  cn(
    'pointer-events-none block rounded-full bg-background shadow-lg ring-0 transition-transform',
    thumbSizeClasses[props.size],
    isChecked.value ? translateClasses[props.size] : 'translate-x-0'
  )
)
</script>

<template>
  <button
    role="switch"
    :aria-checked="isChecked"
    :disabled="disabled"
    :class="computedClass"
    @click="handleClick"
  >
    <span :class="computedThumbClass" />
  </button>
</template>
