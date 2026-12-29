// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/avatar/AvatarFallback.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'



const { AvatarFallback } = RadixVueCompat
import { cn } from '@/lib/utils'

export default function AvatarFallbackPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<AvatarFallback className={cn("vs-xoywcg", cn('flex h-full w-full items-center justify-center rounded-full bg-muted', props.class))}><SlotCompat  /></AvatarFallback>
    ) }
  })
  return __vm.__jsx()
}
