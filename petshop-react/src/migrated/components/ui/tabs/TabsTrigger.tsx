// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/tabs/TabsTrigger.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { inject } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { withDefaults, defineProps, Ref } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'
const disabled: any = undefined





export const TabsTrigger = TabsTriggerPage
export default function TabsTriggerPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  value: string
  class?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false
})

const activeTab = inject<Ref<string>>('activeTab')

const isActive = () => {
  return activeTab?.value === props.value
}

const handleClick = () => {
  if (!props.disabled && activeTab) {
    activeTab.value = props.value
  }
}

    return { __jsx: () => (
<button disabled={disabled} onClick={handleClick} className={cn("vs-vjzz6e", cn(
      'inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
      isActive() ? 'bg-background text-foreground shadow-sm' : 'hover:bg-accent hover:text-accent-foreground',
      props.class
    ))}><SlotCompat  /></button>
    ) }
  })
  return __vm.__jsx()
}
