// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/alert/AlertTitle.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const AlertTitle = AlertTitlePage
export default function AlertTitlePage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<h5 className={cn("vs-secw0g", cn('mb-1 font-medium leading-none tracking-tight', props.class))}><SlotCompat  /></h5>
    ) }
  })
  return __vm.__jsx()
}
