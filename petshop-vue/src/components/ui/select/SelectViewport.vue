<script setup lang="ts">
import { SelectViewport } from 'radix-vue'
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <SelectViewport
    :class="cn(
      'p-1',
      props.class
    )"
  >
    <slot />
  </SelectViewport>
</template>
