// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/alert/AlertDescription.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const AlertDescription = AlertDescriptionPage
export default function AlertDescriptionPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<div className={cn("vs-qjh2no", cn('text-sm [&_p]:leading-relaxed', props.class))}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
