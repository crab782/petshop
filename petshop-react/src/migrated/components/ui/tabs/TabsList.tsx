// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/tabs/TabsList.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { defineProps } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const TabsList = TabsListPage
export default function TabsListPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  class?: string
}

const props = defineProps<Props>()

    return { __jsx: () => (
<div className={cn("vs-9qhlk4", cn('inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground', props.class))}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
