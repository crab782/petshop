// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/select/SelectValue.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const placeholder: any = undefined




export default function SelectValuePage() {
  const __vm = useCompatSetup(() => {
const { SelectValue } = RadixVueCompat

interface Props {
  placeholder?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<SelectValue className={"vs-xdem59"} placeholder={placeholder}><SlotCompat  /></SelectValue>
    ) }
  })
  return __vm.__jsx()
}
