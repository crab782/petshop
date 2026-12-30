// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/select/SelectContent.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const position: any = undefined
const sideOffset: any = undefined




export default function SelectContentPage() {
  const __vm = useCompatSetup(() => {
const { SelectPortal, SelectContent } = RadixVueCompat

interface Props {
  class?: string
  position?: 'item-aligned' | 'popper'
  sideOffset?: number
}

const props = withDefaults(defineProps<Props>(), {
  position: 'popper',
  sideOffset: 4,
})

    return { __jsx: () => (
<SelectPortal className={"vs-1c0b2t"}><SelectContent position={position} sideOffset={sideOffset} className={cn("", cn(
        'relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
        position === 'popper' && 'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
        props.class
      ))}><SlotCompat  /></SelectContent></SelectPortal>
    ) }
  })
  return __vm.__jsx()
}
