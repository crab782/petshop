// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/dialog/DialogTrigger.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { withDefaults, defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const asChild: any = undefined




export default function DialogTriggerPage() {
  const __vm = useCompatSetup(() => {
const { DialogTrigger } = RadixVueCompat

interface Props {
  asChild?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  asChild: false,
})

    return { __jsx: () => (
<DialogTrigger className={"vs-dau7fu"} asChild={asChild}><SlotCompat  /></DialogTrigger>
    ) }
  })
  return __vm.__jsx()
}
