// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/switch/Switch.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
const disabled: any = undefined



export const Switch = SwitchPage
export default function SwitchPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<button role={"switch"} ariaChecked={isChecked.value} disabled={disabled} onClick={handleClick} className={cn("vs-cea2xq", computedClass.value)}><span className={cn("", computedThumbClass.value)} /></button>
    ) }
  })
  return __vm.__jsx()
}
