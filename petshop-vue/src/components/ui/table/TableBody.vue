<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableBodyClass = computed(() =>
  cn('[&_tr:last-child]:border-0', props.class)
)
</script>

<template>
  <tbody :class="tableBodyClass">
    <slot />
  </tbody>
</template>
