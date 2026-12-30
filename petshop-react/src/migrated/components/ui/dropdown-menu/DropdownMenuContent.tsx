// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dropdown-menu/DropdownMenuContent.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const sideOffset: any = undefined




export default function DropdownMenuContentPage() {
  const __vm = useCompatSetup(() => {
const { DropdownMenuContent } = RadixVueCompat

interface Props {
  class?: string
  sideOffset?: number
}

const props = withDefaults(defineProps<Props>(), {
  sideOffset: 4,
})

    return { __jsx: () => (
<DropdownMenuContent sideOffset={sideOffset} className={cn("vs-yye1h8", cn(
      'z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
      props.class
    ))}><SlotCompat  /></DropdownMenuContent>
    ) }
  })
  return __vm.__jsx()
}
