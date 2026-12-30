// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dropdown-menu/DropdownMenu.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const DropdownMenu = DropdownMenuPage
export default function DropdownMenuPage() {
  const __vm = useCompatSetup(() => {
const { DropdownMenuRoot } = RadixVueCompat

interface Props {
  open?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
}>()

    return { __jsx: () => (
<DropdownMenuRoot className={"vs-xmdsbf"} open={open} onOpenChange={(e) => { emit('update:open', e) }}><SlotCompat  /></DropdownMenuRoot>
    ) }
  })
  return __vm.__jsx()
}
