// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dialog/DialogHeader.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const DialogHeader = DialogHeaderPage
export default function DialogHeaderPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<div className={cn("vs-v6ramj", cn('flex flex-col space-y-1.5 text-center sm:text-left', props.class))}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
