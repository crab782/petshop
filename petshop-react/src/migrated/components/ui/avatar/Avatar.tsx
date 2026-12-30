// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/avatar/Avatar.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { RadixVueCompat } from '@/migration/compat/vue-packages'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'

const src: any = undefined
const alt: any = undefined




export const Avatar = AvatarPage
export default function AvatarPage() {
  const __vm = useCompatSetup(() => {
const { AvatarRoot, AvatarImage, AvatarFallback } = RadixVueCompat

interface Props {
  src?: string
  alt?: string
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<AvatarRoot className={cn("vs-gw8wqm", cn('relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full', props.class))}>{src ? (<AvatarImage className={"aspect-square h-full w-full"} src={src} alt={alt} />) : null}
<AvatarFallback className={"flex h-full w-full items-center justify-center rounded-full bg-muted"}><SlotCompat  /></AvatarFallback></AvatarRoot>
    ) }
  })
  return __vm.__jsx()
}
