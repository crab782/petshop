// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/tabs/Tabs.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { provide, ref, watch } from '@/migration/compat'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { SlotCompat } from '@/migration/compat/jsx'




export const Tabs = TabsPage
export default function TabsPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  modelValue?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: ''
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const activeTab = ref(props.modelValue)

watch(() => props.modelValue, (newValue) => {
  activeTab.value = newValue
})

watch(activeTab, (newValue) => {
  emit('update:modelValue', newValue)
})

provide('activeTab', activeTab)

    return { __jsx: () => (
<div className={"vs-2kgtzy"}><SlotCompat  /></div>
    ) }
  })
  return __vm.__jsx()
}
