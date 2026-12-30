// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/table/TableHeader.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const TableHeader = TableHeaderPage
export default function TableHeaderPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableHeaderClass = computed(() =>
  cn('[&_tr]:border-b', props.class)
)

    return { __jsx: () => (
<thead className={cn("vs-flny1j", tableHeaderClass.value)}><SlotCompat  /></thead>
    ) }
  })
  return __vm.__jsx()
}
