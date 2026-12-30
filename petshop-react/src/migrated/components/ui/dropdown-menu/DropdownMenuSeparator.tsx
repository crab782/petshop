// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dropdown-menu/DropdownMenuSeparator.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'


export default function DropdownMenuSeparatorPage() {
  const __vm = useCompatSetup(() => {
const { DropdownMenuSeparator } = RadixVueCompat

interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<DropdownMenuSeparator className={cn("vs-soidv4", cn('-mx-1 my-1 h-px bg-muted', props.class))} />
    ) }
  })
  return __vm.__jsx()
}
