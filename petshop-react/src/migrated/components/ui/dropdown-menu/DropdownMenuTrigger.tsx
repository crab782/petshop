// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dropdown-menu/DropdownMenuTrigger.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { withDefaults, defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const asChild: any = undefined




export default function DropdownMenuTriggerPage() {
  const __vm = useCompatSetup(() => {
const { DropdownMenuTrigger } = RadixVueCompat

interface Props {
  asChild?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  asChild: false,
})

    return { __jsx: () => (
<DropdownMenuTrigger className={"vs-v8zmir"} asChild={asChild}><SlotCompat  /></DropdownMenuTrigger>
    ) }
  })
  return __vm.__jsx()
}
