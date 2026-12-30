// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/card/Card.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const Card = CardPage
export default function CardPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<div className={cn("vs-s1kgta", cn('rounded-lg border bg-card text-card-foreground shadow-sm', props.class))}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
