// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dialog/DialogFooter.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const DialogFooter = DialogFooterPage
export default function DialogFooterPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<div className={cn("vs-lz5wux", cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', props.class))}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
