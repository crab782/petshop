// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/card/CardFooter.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const CardFooter = CardFooterPage
export default function CardFooterPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<div className={cn("vs-lh7lev", cn('flex items-center p-6 pt-0', props.class))}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
