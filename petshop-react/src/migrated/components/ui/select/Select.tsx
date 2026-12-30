// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/select/Select.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const modelValue: any = undefined
const defaultValue: any = undefined
const disabled: any = undefined




export const Select = SelectPage
export default function SelectPage() {
  const __vm = useCompatSetup(() => {
const { SelectRoot } = RadixVueCompat

interface Props {
  modelValue?: string
  defaultValue?: string
  open?: boolean
  disabled?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'update:open', value: boolean): void
}>()

    return { __jsx: () => (
<SelectRoot className={"vs-deojfi"} modelValue={modelValue} defaultValue={defaultValue} open={open} disabled={disabled} onUpdate={(v) => { emit('update:modelValue', v) }} onOpenChange={(e) => { emit('update:open', e) }}><SlotCompat  /></SelectRoot>
    ) }
  })
  return __vm.__jsx()
}
