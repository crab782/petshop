// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/select/SelectItem.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { Check } from '@/migration/compat/icons'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const value: any = undefined
const disabled: any = undefined




export default function SelectItemPage() {
  const __vm = useCompatSetup(() => {
const { SelectItem, SelectItemIndicator, SelectItemText } = RadixVueCompat


interface Props {
  value: string
  disabled?: boolean
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<SelectItem value={value} disabled={disabled} className={cn("vs-oqw4xb", cn(
      'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      props.class
    ))}><span className={"absolute left-2 flex h-3.5 w-3.5 items-center justify-center"}><SelectItemIndicator ><Check className={"h-4 w-4"} /></SelectItemIndicator></span>
<SelectItemText ><SlotCompat  /></SelectItemText></SelectItem>
    ) }
  })
  return __vm.__jsx()
}
