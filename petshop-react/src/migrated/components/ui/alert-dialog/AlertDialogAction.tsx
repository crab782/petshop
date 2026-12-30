// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/alert-dialog/AlertDialogAction.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { inject } from '@/migration/compat'
import { Button } from '@/components/ui/button'
import { SlotCompat } from '@/migration/compat/jsx'



export const AlertDialogAction = AlertDialogActionPage
export default function AlertDialogActionPage() {
  const __vm = useCompatSetup(() => {
const setOpen = inject<(value: boolean) => void>('alertDialogSetOpen') ?? (() => {})

    return { __jsx: () => (
<Button className={"vs-u50s1x"} onClick={(e) => { setOpen(false) }}><SlotCompat  /></Button>
    ) }
  })
  return __vm.__jsx()
}
