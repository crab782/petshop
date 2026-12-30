// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/card/CardDescription.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const CardDescription = CardDescriptionPage
export default function CardDescriptionPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<p className={cn("vs-chxhu", cn('text-sm text-muted-foreground', props.class))}><SlotCompat  /></p>
    ) }
  })
  return __vm.__jsx()
}
