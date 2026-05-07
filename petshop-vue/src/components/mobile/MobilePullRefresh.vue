<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { cn } from '@/lib/utils'

type RefreshStatus = 'normal' | 'pulling' | 'loosing' | 'loading' | 'success'

interface Props {
  disabled?: boolean
  pullingText?: string
  loosingText?: string
  loadingText?: string
  successText?: string
  successDuration?: number
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  pullingText: '下拉刷新',
  loosingText: '释放刷新',
  loadingText: '加载中...',
  successText: '刷新成功',
  successDuration: 500,
})

const emit = defineEmits<{
  (e: 'refresh'): Promise<void> | void
}>()

const containerRef = ref<HTMLElement | null>(null)
const translateY = ref(0)
const startY = ref(0)
const currentY = ref(0)
const isDragging = ref(false)
const status = ref<RefreshStatus>('normal')
const isLoading = ref(false)

const distance = computed(() => Math.max(0, -translateY.value))
const threshold = 60

const statusText = computed(() => {
  const texts: Record<RefreshStatus, string> = {
    normal: '',
    pulling: props.pullingText,
    loosing: props.loosingText,
    loading: props.loadingText,
    success: props.successText,
  }
  return texts[status.value]
})

const indicatorStyle = computed(() => ({
  height: `${distance.value}px`,
  transition: isDragging.value ? 'none' : 'height 0.3s ease-out',
}))

const handleTouchStart = (e: TouchEvent) => {
  if (props.disabled || isLoading.value) return
  
  const scrollTop = containerRef.value?.scrollTop || 0
  if (scrollTop > 0) return
  
  startY.value = e.touches[0].clientY
  currentY.value = startY.value
  isDragging.value = true
}

const handleTouchMove = (e: TouchEvent) => {
  if (!isDragging.value || props.disabled || isLoading.value) return
  
  currentY.value = e.touches[0].clientY
  const deltaY = currentY.value - startY.value
  
  if (deltaY > 0) {
    e.preventDefault()
    translateY.value = -deltaY * 0.5
    
    if (distance.value >= threshold) {
      status.value = 'loosing'
    } else {
      status.value = 'pulling'
    }
  }
}

const handleTouchEnd = async () => {
  if (!isDragging.value || props.disabled) return
  
  isDragging.value = false
  
  if (distance.value >= threshold) {
    status.value = 'loading'
    isLoading.value = true
    translateY.value = -threshold
    
    try {
      await emit('refresh')
      status.value = 'success'
      setTimeout(() => {
        translateY.value = 0
        status.value = 'normal'
      }, props.successDuration)
    } catch (error) {
      console.error('Refresh failed:', error)
      translateY.value = 0
      status.value = 'normal'
    } finally {
      isLoading.value = false
    }
  } else {
    translateY.value = 0
    status.value = 'normal'
  }
}

onMounted(() => {
  if (containerRef.value) {
    containerRef.value.addEventListener('touchmove', handleTouchMove, { passive: false })
  }
})

onUnmounted(() => {
  if (containerRef.value) {
    containerRef.value.removeEventListener('touchmove', handleTouchMove)
  }
})
</script>

<template>
  <div class="relative overflow-hidden">
    <div
      class="absolute top-0 left-0 right-0 flex items-center justify-center overflow-hidden"
      :style="indicatorStyle"
    >
      <div class="flex flex-col items-center text-muted-foreground">
        <svg
          v-if="status === 'loading'"
          class="animate-spin h-6 w-6 mb-2"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <svg
          v-else-if="status === 'success'"
          class="h-6 w-6 mb-2 text-green-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M5 13l4 4L19 7"
          />
        </svg>
        <svg
          v-else
          class="h-6 w-6 mb-2 transition-transform duration-300"
          :class="status === 'loosing' ? 'rotate-180' : ''"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
        <span class="text-sm">{{ statusText }}</span>
      </div>
    </div>
    
    <div
      ref="containerRef"
      class="transition-transform duration-300"
      :style="{ transform: `translateY(${distance}px)` }"
      @touchstart="handleTouchStart"
      @touchend="handleTouchEnd"
    >
      <slot />
    </div>
  </div>
</template>
