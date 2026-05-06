<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { cn } from '@/lib/utils'

interface TabBarItem {
  key: string
  label: string
  icon: string
  activeIcon?: string
  path?: string
  badge?: number | string
}

interface Props {
  items: TabBarItem[]
  activeIndex?: number
  fixed?: boolean
  showBadge?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  activeIndex: 0,
  fixed: true,
  showBadge: true,
})

const emit = defineEmits<{
  (e: 'change', index: number, item: TabBarItem): void
}>()

const router = useRouter()
const route = useRoute()

const handleItemClick = (index: number, item: TabBarItem) => {
  emit('change', index, item)
  if (item.path) {
    router.push(item.path)
  }
}

const isActive = (index: number, item: TabBarItem): boolean => {
  if (item.path && route.path === item.path) {
    return true
  }
  return index === props.activeIndex
}

const tabbarClasses = computed(() =>
  cn(
    'w-full bg-background border-t border-border transition-all duration-300',
    props.fixed && 'fixed bottom-0 left-0 z-50',
    'dark:bg-background dark:border-border',
    'safe-area-bottom'
  )
)
</script>

<template>
  <nav :class="tabbarClasses">
    <div class="flex items-center justify-around h-14">
      <button
        v-for="(item, index) in items"
        :key="item.key"
        @click="handleItemClick(index, item)"
        class="flex flex-col items-center justify-center flex-1 h-full relative"
        :class="[
          isActive(index, item)
            ? 'text-primary'
            : 'text-muted-foreground',
        ]"
      >
        <div class="relative">
          <component
            :is="item.icon"
            v-if="typeof item.icon === 'object'"
            class="w-6 h-6"
          />
          <span v-else class="text-xl">{{ item.icon }}</span>
          
          <span
            v-if="showBadge && item.badge"
            class="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 text-xs text-white bg-destructive rounded-full flex items-center justify-center"
          >
            {{ typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge }}
          </span>
        </div>
        <span class="text-xs mt-1">{{ item.label }}</span>
      </button>
    </div>
  </nav>
</template>

<style scoped>
.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom, 0);
}
</style>
