<script setup lang="ts">
import { AvatarImage } from 'radix-vue'
import { cn } from '@/lib/utils'

interface Props {
  src: string
  alt?: string
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <AvatarImage
    v-bind="props"
    :class="cn('aspect-square h-full w-full', props.class)"
  />
</template>
