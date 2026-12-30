// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/tabs/TabsContent.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { inject, computed } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { defineProps, Ref } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const TabsContent = TabsContentPage
export default function TabsContentPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  value: string
  class?: string
}

const props = defineProps<Props>()

const activeTab = inject<Ref<string>>('activeTab')

const isVisible = computed(() => {
  return activeTab?.value === props.value
})

    return { __jsx: () => (
<>{isVisible.value ? (<div className={cn("vs-qq9l79", cn('mt-4 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', props.class))}><SlotCompat  /></div>) : null}</>
    ) }
  })
  return __vm.__jsx()
}
