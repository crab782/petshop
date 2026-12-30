// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/avatar/AvatarImage.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'


export default function AvatarImagePage() {
  const __vm = useCompatSetup(() => {
const { AvatarImage } = RadixVueCompat

interface Props {
  src: string
  alt?: string
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<AvatarImage {...props} className={cn("vs-qmcikz", cn('aspect-square h-full w-full', props.class))} />
    ) }
  })
  return __vm.__jsx()
}
