// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/table/TableFooter.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const TableFooter = TableFooterPage
export default function TableFooterPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableFooterClass = computed(() =>
  cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', props.class)
)

    return { __jsx: () => (
<tfoot className={cn("vs-ot9bt5", tableFooterClass.value)}><SlotCompat  /></tfoot>
    ) }
  })
  return __vm.__jsx()
}
