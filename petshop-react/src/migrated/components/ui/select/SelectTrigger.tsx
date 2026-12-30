// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/select/SelectTrigger.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { ChevronDown } from '@/migration/compat/icons'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const disabled: any = undefined




export default function SelectTriggerPage() {
  const __vm = useCompatSetup(() => {
const { SelectTrigger, SelectIcon } = RadixVueCompat


interface Props {
  class?: string
  disabled?: boolean
}

const props = defineProps<Props>()

    return { __jsx: () => (
<SelectTrigger disabled={disabled} className={cn("vs-65qp1y", cn(
      'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1',
      props.class
    ))}><SlotCompat  />
<SelectIcon as-child={true}><ChevronDown className={"h-4 w-4 opacity-50"} /></SelectIcon></SelectTrigger>
    ) }
  })
  return __vm.__jsx()
}
