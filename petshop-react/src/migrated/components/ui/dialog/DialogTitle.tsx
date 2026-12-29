// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dialog/DialogTitle.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'



const { DialogTitle } = RadixVueCompat
import { cn } from '@/lib/utils'

export default function DialogTitlePage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<DialogTitle className={cn("vs-85a7nu", cn('text-lg font-semibold leading-none tracking-tight', props.class))}><SlotCompat  /></DialogTitle>
    ) }
  })
  return __vm.__jsx()
}
