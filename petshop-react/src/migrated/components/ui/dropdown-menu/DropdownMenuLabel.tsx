// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dropdown-menu/DropdownMenuLabel.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export default function DropdownMenuLabelPage() {
  const __vm = useCompatSetup(() => {
const { DropdownMenuLabel } = RadixVueCompat

interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<DropdownMenuLabel className={cn("vs-bq3rcx", cn('px-2 py-1.5 text-sm font-semibold', props.class))}><SlotCompat  /></DropdownMenuLabel>
    ) }
  })
  return __vm.__jsx()
}
