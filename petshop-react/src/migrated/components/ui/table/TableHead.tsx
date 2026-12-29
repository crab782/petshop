// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/table/TableHead.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const TableHead = TableHeadPage
export default function TableHeadPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  class: '',
})

const tableHeadClass = computed(() =>
  cn(
    'h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0',
    props.class
  )
)

    return { __jsx: () => (
<th className={cn("vs-sevv7g", tableHeadClass.value)}><SlotCompat  /></th>
    ) }
  })
  return __vm.__jsx()
}
