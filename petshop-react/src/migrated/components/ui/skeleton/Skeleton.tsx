// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/skeleton/Skeleton.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'


export const Skeleton = SkeletonPage
export default function SkeletonPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<div className={cn("vs-8l0vya", cn('animate-pulse rounded-md bg-muted', props.class))} />
    ) }
  })
  return __vm.__jsx()
}
