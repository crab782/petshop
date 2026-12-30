// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/checkbox/Checkbox.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { Check } from '@/migration/compat/icons'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
const modelValue: any = undefined
const id: any = undefined
const disabled: any = undefined



export const Checkbox = CheckboxPage
export default function CheckboxPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  modelValue?: boolean
  disabled?: boolean
  id?: string
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const toggle = () => {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue)
  }
}

const checkboxClass = computed(() =>
  cn(
    'peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    props.modelValue ? 'bg-primary text-primary-foreground' : 'bg-background',
    props.class
  )
)

    return { __jsx: () => (
<button type={"button"} role={"checkbox"} ariaChecked={modelValue} id={id} disabled={disabled} onClick={toggle} className={cn("vs-sho5c2", checkboxClass.value)}>{modelValue ? (<Check className={"h-4 w-4"} />) : null}</button>
    ) }
  })
  return __vm.__jsx()
}
