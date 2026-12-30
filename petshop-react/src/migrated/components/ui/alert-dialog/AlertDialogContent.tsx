// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/alert-dialog/AlertDialogContent.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { inject, ref } from '@/migration/compat'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { Ref } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const AlertDialogContent = AlertDialogContentPage
export default function AlertDialogContentPage() {
  const __vm = useCompatSetup(() => {
const internalOpen = inject<Ref<boolean>>('alertDialogOpen') ?? ref(false)
const setOpen = inject<(value: boolean) => void>('alertDialogSetOpen') ?? (() => {})

    return { __jsx: () => (
<Dialog className={"vs-kz60na"} open={internalOpen} onOpenChange={setOpen}><DialogContent className={"sm:max-w-[425px]"} onInteractOutside={(e) => { event.preventDefault() }}><SlotCompat  /></DialogContent></Dialog>
    ) }
  })
  return __vm.__jsx()
}
