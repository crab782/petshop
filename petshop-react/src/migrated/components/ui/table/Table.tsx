// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/table/Table.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const Table = TablePage
export default function TablePage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableClass = computed(() =>
  cn('w-full caption-bottom text-sm', props.class)
)

    return { __jsx: () => (
<div className={"vs-saitz8 relative w-full overflow-auto"}><table className={cn("", tableClass.value)}><SlotCompat  /></table></div>
    ) }
  })
  return __vm.__jsx()
}
