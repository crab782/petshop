// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/table/TableRow.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const TableRow = TableRowPage
export default function TableRowPage() {
  const __vm = useCompatSetup(() => {
const $attrs = {}
interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableRowClass = computed(() =>
  cn('border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted', props.class)
)

    return { __jsx: () => (
<tr dataState={($attrs as any)['data-state']} className={cn("vs-ofalda", tableRowClass.value)}><SlotCompat  /></tr>
    ) }
  })
  return __vm.__jsx()
}
