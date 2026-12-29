// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/radio-group/RadioGroup.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { provide, ref, watch } from '@/migration/compat'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const RadioGroup = RadioGroupPage
export default function RadioGroupPage() {
  const __vm = useCompatSetup(() => {
const $props = {}
interface Props {
  modelValue?: string
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: ''
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const value = ref(props.modelValue)

watch(() => props.modelValue, (newValue) => {
  value.value = newValue
})

watch(value, (newValue) => {
  emit('update:modelValue', newValue)
})

provide('radioGroupValue', value)

    return { __jsx: () => (
<div role={"radiogroup"} className={cn("vs-9votvr", $props.class)}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
