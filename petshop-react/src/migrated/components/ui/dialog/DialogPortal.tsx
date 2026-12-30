// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dialog/DialogPortal.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export default function DialogPortalPage() {
  const __vm = useCompatSetup(() => {
const { DialogPortal, DialogOverlay } = RadixVueCompat

interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<DialogPortal className={"vs-2xgd0q"}><DialogOverlay className={"fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"} />
<SlotCompat  /></DialogPortal>
    ) }
  })
  return __vm.__jsx()
}
