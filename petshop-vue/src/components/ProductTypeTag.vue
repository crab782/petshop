<script setup lang="ts">
import { computed } from 'vue'
import { PawPrint, Package } from 'lucide-vue-next'
import Badge from '@/components/ui/badge/Badge.vue'
import { cn } from '@/lib/utils'

const props = defineProps({
  type: {
    type: String as () => 'live_pet' | 'pet_supplies',
    required: true,
    validator: (value: string) => ['live_pet', 'pet_supplies'].includes(value)
  }
})

const tagConfig = computed(() => {
  if (props.type === 'live_pet') {
    return {
      text: '活体宠物',
      icon: PawPrint,
      class: 'bg-amber-500 text-white hover:bg-amber-600 border-transparent'
    }
  }
  return {
    text: '宠物周边',
    icon: Package,
    class: 'bg-emerald-500 text-white hover:bg-emerald-600 border-transparent'
  }
})
</script>

<template>
  <Badge
    :class="cn('inline-flex items-center gap-1 px-3 py-1 font-medium', tagConfig.class)"
  >
    <component :is="tagConfig.icon" class="w-3.5 h-3.5" />
    <span class="text-xs">{{ tagConfig.text }}</span>
  </Badge>
</template>
