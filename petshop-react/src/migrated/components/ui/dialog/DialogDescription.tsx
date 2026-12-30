// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dialog/DialogDescription.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export default function DialogDescriptionPage() {
  const __vm = useCompatSetup(() => {
const { DialogDescription } = RadixVueCompat

interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<DialogDescription className={cn("vs-k0ghv2", cn('text-sm text-muted-foreground', props.class))}><SlotCompat  /></DialogDescription>
    ) }
  })
  return __vm.__jsx()
}
