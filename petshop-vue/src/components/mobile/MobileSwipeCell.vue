<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { cn } from '@/lib/utils'

interface Action {
  key: string
  label: string
  icon?: string
  color?: string
  bgColor?: string
}

interface Props {
  actions: Action[]
  disabled?: boolean
  threshold?: number
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  threshold: 80,
})

const emit = defineEmits<{
  (e: 'open'): void
  (e: 'close'): void
  (e: 'click', action: Action): void
}>()

const cellRef = ref<HTMLElement | null>(null)
const translateX = ref(0)
const startX = ref(0)
const startY = ref(0)
const currentX = ref(0)
const isOpen = ref(false)
const isDragging = ref(false)
const isVerticalScroll = ref(false)

const actionsWidth = computed(() => props.actions.length * 80)

const cellStyle = computed(() => ({
  transform: `translateX(${translateX.value}px)`,
  transition: isDragging.value ? 'none' : 'transform 0.3s ease-out',
}))

const handleTouchStart = (e: TouchEvent) => {
  if (props.disabled) return
  
  startX.value = e.touches[0].clientX
  startY.value = e.touches[0].clientY
  currentX.value = startX.value
  isDragging.value = true
  isVerticalScroll.value = false
}

const handleTouchMove = (e: TouchEvent) => {
  if (!isDragging.value || props.disabled) return
  
  currentX.value = e.touches[0].clientX
  const currentY = e.touches[0].clientY
  const deltaX = currentX.value - startX.value
  const deltaY = currentY - startY.value
  
  if (!isVerticalScroll.value && Math.abs(deltaY) > Math.abs(deltaX)) {
    isVerticalScroll.value = true
    return
  }
  
  if (isVerticalScroll.value) return
  
  if (isOpen.value) {
    translateX.value = Math.min(0, deltaX - actionsWidth.value)
  } else {
    translateX.value = Math.min(0, Math.max(-actionsWidth.value, deltaX))
  }
}

const handleTouchEnd = () => {
  if (!isDragging.value || props.disabled) return
  
  isDragging.value = false
  
  if (isVerticalScroll.value) {
    translateX.value = isOpen.value ? -actionsWidth.value : 0
    return
  }
  
  const deltaX = currentX.value - startX.value
  
  if (isOpen.value) {
    if (deltaX > props.threshold) {
      close()
    } else {
      translateX.value = -actionsWidth.value
    }
  } else {
    if (-deltaX > props.threshold) {
      open()
    } else {
      translateX.value = 0
    }
  }
}

const open = () => {
  isOpen.value = true
  translateX.value = -actionsWidth.value
  emit('open')
}

const close = () => {
  isOpen.value = false
  translateX.value = 0
  emit('close')
}

const handleActionClick = (action: Action) => {
  emit('click', action)
  close()
}

const handleContentClick = () => {
  if (isOpen.value) {
    close()
  }
}

onMounted(() => {
  document.addEventListener('touchmove', handleTouchMove, { passive: true })
})

onUnmounted(() => {
  document.removeEventListener('touchmove', handleTouchMove)
})

defineExpose({
  open,
  close,
})
</script>

<template>
  <div class="relative overflow-hidden">
    <div
      ref="cellRef"
      class="relative bg-background"
      :style="cellStyle"
      @touchstart="handleTouchStart"
      @touchend="handleTouchEnd"
      @click="handleContentClick"
    >
      <slot />
    </div>
    
    <div
      class="absolute top-0 right-0 bottom-0 flex"
      :style="{ width: `${actionsWidth}px` }"
    >
      <button
        v-for="action in actions"
        :key="action.key"
        @click.stop="handleActionClick(action)"
        :class="[
          'w-20 flex flex-col items-center justify-center text-white transition-colors',
          'active:opacity-80',
        ]"
        :style="{
          backgroundColor: action.bgColor || '#ef4444',
          color: action.color || '#ffffff',
        }"
      >
        <span v-if="action.icon" class="text-xl mb-1">{{ action.icon }}</span>
        <span class="text-xs">{{ action.label }}</span>
      </button>
    </div>
  </div>
</template>
