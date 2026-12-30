// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/select/SelectLabel.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export default function SelectLabelPage() {
  const __vm = useCompatSetup(() => {
const { SelectLabel } = RadixVueCompat

interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<SelectLabel className={cn("vs-urcql6", cn('py-1.5 pl-8 pr-2 text-sm font-semibold', props.class))}><SlotCompat  /></SelectLabel>
    ) }
  })
  return __vm.__jsx()
}
