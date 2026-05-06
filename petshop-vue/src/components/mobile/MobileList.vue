<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { cn } from '@/lib/utils'

interface ListItem {
  id: string | number
  [key: string]: unknown
}

interface Props {
  items?: ListItem[]
  groupKey?: string
  showIndex?: boolean
  virtualScroll?: boolean
  itemHeight?: number
  height?: string | number
  stickyHeader?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  groupKey: '',
  showIndex: false,
  virtualScroll: false,
  itemHeight: 48,
  height: 'auto',
  stickyHeader: true,
})

const emit = defineEmits<{
  (e: 'click', item: ListItem, index: number): void
  (e: 'scroll', scrollTop: number): void
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const scrollTop = ref(0)
const visibleStart = ref(0)
const visibleEnd = ref(20)

const ITEM_HEIGHT = props.itemHeight
const BUFFER_SIZE = 5

const groupedItems = computed(() => {
  if (!props.groupKey) {
    return { '': props.items }
  }

  const groups: Record<string, ListItem[]> = {}
  props.items.forEach((item) => {
    const key = String(item[props.groupKey] || '')
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(item)
  })

  return groups
})

const groupKeys = computed(() => Object.keys(groupedItems.value))

const indexList = computed(() => {
  if (!props.showIndex) return []
  return groupKeys.value.filter((k) => k !== '')
})

const containerHeight = computed(() => {
  if (typeof props.height === 'number') {
    return `${props.height}px`
  }
  return props.height
})

const totalHeight = computed(() => {
  if (!props.virtualScroll) return 'auto'

  let height = 0
  groupKeys.value.forEach((key) => {
    height += 32
    height += groupedItems.value[key].length * ITEM_HEIGHT
  })
  return `${height}px`
})

const visibleItems = computed(() => {
  if (!props.virtualScroll) return null

  const result: Array<{ group: string; items: Array<{ item: ListItem; index: number }> }> = []
  let currentIndex = 0
  let currentHeight = 0

  groupKeys.value.forEach((key) => {
    currentHeight += 32

    const groupItems: Array<{ item: ListItem; index: number }> = []
    groupedItems.value[key].forEach((item) => {
      if (currentHeight >= visibleStart.value && currentHeight <= visibleEnd.value) {
        groupItems.push({ item, index: currentIndex })
      }
      currentHeight += ITEM_HEIGHT
      currentIndex++
    })

    if (groupItems.length > 0) {
      result.push({ group: key, items: groupItems })
    }
  })

  return result
})

const handleScroll = () => {
  if (!containerRef.value) return

  const top = containerRef.value.scrollTop
  scrollTop.value = top
  emit('scroll', top)

  if (props.virtualScroll) {
    visibleStart.value = Math.max(0, top - BUFFER_SIZE * ITEM_HEIGHT)
    visibleEnd.value = top + (containerRef.value.clientHeight || 0) + BUFFER_SIZE * ITEM_HEIGHT
  }
}

const scrollToIndex = (index: number) => {
  if (!containerRef.value) return

  let targetTop = 0
  let currentIndex = 0

  for (const key of groupKeys.value) {
    if (currentIndex + groupedItems.value[key].length > index) {
      targetTop += 32
      targetTop += (index - currentIndex) * ITEM_HEIGHT
      break
    }
    targetTop += 32
    targetTop += groupedItems.value[key].length * ITEM_HEIGHT
    currentIndex += groupedItems.value[key].length
  }

  containerRef.value.scrollTop = targetTop
}

const scrollToGroup = (groupKey: string) => {
  if (!containerRef.value) return

  let targetTop = 0
  for (const key of groupKeys.value) {
    if (key === groupKey) break
    targetTop += 32
    targetTop += groupedItems.value[key].length * ITEM_HEIGHT
  }

  containerRef.value.scrollTop = targetTop
}

const handleItemClick = (item: ListItem, index: number) => {
  emit('click', item, index)
}

const handleIndexClick = (key: string) => {
  scrollToGroup(key)
}

onMounted(() => {
  if (containerRef.value) {
    visibleEnd.value = visibleStart.value + (containerRef.value.clientHeight || 0) + BUFFER_SIZE * ITEM_HEIGHT
  }
})

defineExpose({
  scrollToIndex,
  scrollToGroup,
})
</script>

<template>
  <div class="mobile-list relative">
    <div
      ref="containerRef"
      class="overflow-y-auto scrollbar-hide"
      :style="{ height: containerHeight }"
      @scroll="handleScroll"
    >
      <div :style="{ height: virtualScroll ? totalHeight : 'auto' }">
        <template v-if="virtualScroll && visibleItems">
          <div
            v-for="(group, gIndex) in visibleItems"
            :key="gIndex"
            class="relative"
          >
            <div
              v-if="group.group"
              class="sticky top-0 z-10 px-4 py-2 text-sm font-medium text-muted-foreground bg-muted/50"
              :class="{ 'sticky': stickyHeader }"
            >
              {{ group.group }}
            </div>
            <div
              v-for="{ item, index } in group.items"
              :key="item.id"
              class="flex items-center px-4 bg-background border-b border-border last:border-b-0 active:bg-accent/50 transition-colors touch-manipulation"
              :style="{ height: `${ITEM_HEIGHT}px` }"
              @click="handleItemClick(item, index)"
            >
              <slot name="item" :item="item" :index="index">
                <span class="text-foreground">{{ item }}</span>
              </slot>
            </div>
          </div>
        </template>

        <template v-else>
          <div
            v-for="(items, key) in groupedItems"
            :key="key"
            class="relative"
          >
            <div
              v-if="key"
              class="sticky top-0 z-10 px-4 py-2 text-sm font-medium text-muted-foreground bg-muted/50"
              :class="{ 'sticky': stickyHeader }"
            >
              {{ key }}
            </div>
            <div
              v-for="(item, index) in items"
              :key="item.id"
              class="flex items-center px-4 bg-background border-b border-border last:border-b-0 active:bg-accent/50 transition-colors touch-manipulation"
              :style="{ height: `${ITEM_HEIGHT}px` }"
              @click="handleItemClick(item, index)"
            >
              <slot name="item" :item="item" :index="index">
                <span class="text-foreground">{{ item }}</span>
              </slot>
            </div>
          </div>
        </template>
      </div>
    </div>

    <div
      v-if="showIndex && indexList.length > 0"
      class="absolute right-1 top-1/2 -translate-y-1/2 flex flex-col items-center z-20"
    >
      <button
        v-for="key in indexList"
        :key="key"
        class="w-6 h-6 flex items-center justify-center text-xs text-muted-foreground hover:text-primary active:bg-accent rounded touch-manipulation"
        @click="handleIndexClick(key)"
      >
        {{ key.slice(0, 1) }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
