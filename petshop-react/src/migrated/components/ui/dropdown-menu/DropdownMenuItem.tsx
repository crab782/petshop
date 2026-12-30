// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dropdown-menu/DropdownMenuItem.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const disabled: any = undefined




export default function DropdownMenuItemPage() {
  const __vm = useCompatSetup(() => {
const { DropdownMenuItem } = RadixVueCompat

interface Props {
  class?: string
  disabled?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'select', event: Event): void
}>()

    return { __jsx: () => (
<DropdownMenuItem disabled={disabled} onSelect={(e) => { emit('select', e) }} className={cn("vs-jeh388", cn(
      'relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      props.class
    ))}><SlotCompat  /></DropdownMenuItem>
    ) }
  })
  return __vm.__jsx()
}
