// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/radio-group/RadioGroupItem.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { inject, ref } from '@/migration/compat'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const RadioGroupItem = RadioGroupItemPage
export default function RadioGroupItemPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  value: string
}

const props = defineProps<Props>()

const groupValue = inject<ReturnType<typeof ref<string>>>('radioGroupValue')

const isChecked = () => {
  return groupValue?.value === props.value
}

const onChange = () => {
  if (groupValue) {
    groupValue.value = props.value
  }
}

    return { __jsx: () => (
<div className={"vs-x8ec92 inline-flex flex-col"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={props.value} checked={isChecked} onChange={onChange} />
<SlotCompat  /></label></div>
    ) }
  })
  return __vm.__jsx()
}
