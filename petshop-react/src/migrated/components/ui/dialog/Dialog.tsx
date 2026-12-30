// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dialog/Dialog.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { X } from '@/migration/compat/icons'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const Dialog = DialogPage
export default function DialogPage() {
  const __vm = useCompatSetup(() => {
const { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription, DialogClose } = RadixVueCompat


interface Props {
  open?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  open: undefined,
})

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
}>()

    return { __jsx: () => (
<DialogRoot className={"vs-az365a"} open={open} onOpenChange={(e) => { emit('update:open', e) }}><SlotCompat  /></DialogRoot>
    ) }
  })
  return __vm.__jsx()
}
