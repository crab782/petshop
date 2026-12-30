// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/alert-dialog/AlertDialogHeader.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { SlotCompat } from '@/migration/compat/jsx'



export const AlertDialogHeader = AlertDialogHeaderPage
export default function AlertDialogHeaderPage() {
  const __vm = useCompatSetup(() => {


    return { __jsx: () => (
<DialogHeader className={"vs-w7u1uk"}><DialogTitle ><SlotCompat  /></DialogTitle></DialogHeader>
    ) }
  })
  return __vm.__jsx()
}
