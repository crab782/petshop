<script setup lang="ts">
import { inject } from 'vue'
import { cn } from '@/lib/utils'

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
</script>

<template>
  <button
    :class="cn(
      'inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
      isActive() ? 'bg-background text-foreground shadow-sm' : 'hover:bg-accent hover:text-accent-foreground',
      props.class
    )"
    :disabled="disabled"
    @click="handleClick"
  >
    <slot />
  </button>
</template>
