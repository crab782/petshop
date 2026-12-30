// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/table/TableCaption.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const TableCaption = TableCaptionPage
export default function TableCaptionPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableCaptionClass = computed(() =>
  cn('mt-4 text-sm text-muted-foreground', props.class)
)

    return { __jsx: () => (
<caption className={cn("vs-x2spfe", tableCaptionClass.value)}><SlotCompat  /></caption>
    ) }
  })
  return __vm.__jsx()
}
