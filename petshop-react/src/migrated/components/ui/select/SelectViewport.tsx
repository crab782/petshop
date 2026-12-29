// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/select/SelectViewport.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'



const { SelectViewport } = RadixVueCompat
import { cn } from '@/lib/utils'

export default function SelectViewportPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<SelectViewport className={cn("vs-mqg7xg", cn(
      'p-1',
      props.class
    ))}><SlotCompat  /></SelectViewport>
    ) }
  })
  return __vm.__jsx()
}
