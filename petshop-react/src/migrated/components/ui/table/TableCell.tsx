// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/table/TableCell.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const TableCell = TableCellPage
export default function TableCellPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableCellClass = computed(() =>
  cn('p-4 align-middle [&:has([role=checkbox])]:pr-0', props.class)
)

    return { __jsx: () => (
<td className={cn("vs-vovsxq", tableCellClass.value)}><SlotCompat  /></td>
    ) }
  })
  return __vm.__jsx()
}
