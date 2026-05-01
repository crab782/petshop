<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableHeaderClass = computed(() =>
  cn('[&_tr]:border-b', props.class)
)
</script>

<template>
  <thead :class="tableHeaderClass">
    <slot />
  </thead>
</template>
