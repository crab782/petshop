// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/card/CardTitle.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const CardTitle = CardTitlePage
export default function CardTitlePage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<h3 className={cn("vs-y8o4cq", cn('text-2xl font-semibold leading-none tracking-tight', props.class))}><SlotCompat  /></h3>
    ) }
  })
  return __vm.__jsx()
}
