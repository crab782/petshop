// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/card/CardHeader.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const CardHeader = CardHeaderPage
export default function CardHeaderPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<div className={cn("vs-c9m7n9", cn('flex flex-col space-y-1.5 p-6', props.class))}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
