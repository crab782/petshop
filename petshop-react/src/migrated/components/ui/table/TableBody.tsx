// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/table/TableBody.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const TableBody = TableBodyPage
export default function TableBodyPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableBodyClass = computed(() =>
  cn('[&_tr:last-child]:border-0', props.class)
)

    return { __jsx: () => (
<tbody className={cn("vs-3zsepq", tableBodyClass.value)}><SlotCompat  /></tbody>
    ) }
  })
  return __vm.__jsx()
}
