// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/alert-dialog/AlertDialog.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { provide, ref } from '@/migration/compat'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const AlertDialog = AlertDialogPage
export default function AlertDialogPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  open?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  open: false
})

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const internalOpen = ref(props.open)

const setOpen = (value: boolean) => {
  internalOpen.value = value
  emit('update:open', value)
}

provide('alertDialogOpen', internalOpen)
provide('alertDialogSetOpen', setOpen)

    return { __jsx: () => (
<SlotCompat className={"vs-msftv3"} />
    ) }
  })
  return __vm.__jsx()
}
