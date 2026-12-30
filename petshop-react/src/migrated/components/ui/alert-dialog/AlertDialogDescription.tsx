// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/alert-dialog/AlertDialogDescription.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { DialogDescription } from '@/components/ui/dialog'
import { SlotCompat } from '@/migration/compat/jsx'



export const AlertDialogDescription = AlertDialogDescriptionPage
export default function AlertDialogDescriptionPage() {
  const __vm = useCompatSetup(() => {


    return { __jsx: () => (
<DialogDescription className={"vs-q61ubh text-sm text-muted-foreground"}><SlotCompat  /></DialogDescription>
    ) }
  })
  return __vm.__jsx()
}
