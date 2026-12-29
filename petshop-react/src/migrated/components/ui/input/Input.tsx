// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/input/Input.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
const type: any = undefined
const modelValue: any = undefined
const placeholder: any = undefined
const disabled: any = undefined



export const Input = InputPage
export default function InputPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  modelValue?: string | number
  type?: string
  placeholder?: string
  disabled?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const inputClass = computed(() =>
  cn(
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    props.class
  )
)

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}

    return { __jsx: () => (
<input type={type} value={modelValue} placeholder={placeholder} disabled={disabled} onInput={handleInput} className={cn("vs-7r5k8k", inputClass.value)} />
    ) }
  })
  return __vm.__jsx()
}
