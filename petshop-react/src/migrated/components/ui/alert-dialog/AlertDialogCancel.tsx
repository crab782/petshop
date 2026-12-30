// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/alert-dialog/AlertDialogCancel.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { inject } from '@/migration/compat'
import { Button } from '@/components/ui/button'
import { SlotCompat } from '@/migration/compat/jsx'



export const AlertDialogCancel = AlertDialogCancelPage
export default function AlertDialogCancelPage() {
  const __vm = useCompatSetup(() => {
const setOpen = inject<(value: boolean) => void>('alertDialogSetOpen') ?? (() => {})

    return { __jsx: () => (
<Button className={"vs-uqwp55"} variant={"outline"} onClick={(e) => { setOpen(false) }}><SlotCompat  /></Button>
    ) }
  })
  return __vm.__jsx()
}
