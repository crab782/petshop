// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/select/SelectSeparator.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'

const { SelectSeparator } = RadixVueCompat
import { cn } from '@/lib/utils'

export default function SelectSeparatorPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<SelectSeparator className={cn("vs-k2v5xz", cn('-mx-1 my-1 h-px bg-muted', props.class))} />
    ) }
  })
  return __vm.__jsx()
}
