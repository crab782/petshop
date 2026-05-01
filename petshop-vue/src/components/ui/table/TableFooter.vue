<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()

const tableFooterClass = computed(() =>
  cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', props.class)
)
</script>

<template>
  <tfoot :class="tableFooterClass">
    <slot />
  </tfoot>
</template>
