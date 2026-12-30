// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/label/Label.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const Label = LabelPage
export default function LabelPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  for?: string
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<label htmlFor={props.for} className={cn("vs-1p6zjs", cn('text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70', props.class))}><SlotCompat  /></label>
    ) }
  })
  return __vm.__jsx()
}
